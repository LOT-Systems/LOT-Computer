// Register sequence after esp32-camera (Espressif, Apache-2.0) target/esp32s3/ll_cam.c, reduced to one format and one frame at a time.
// The ready-made driver is not used because it has no HM01B0 support.
#include "camera.h"
#include <Arduino.h>
#include <Wire.h>
#include <driver/gpio.h>
#include <driver/periph_ctrl.h>
#include <esp_heap_caps.h>
#include <esp_private/gdma.h>
#include <esp_rom_gpio.h>
#include <hal/dma_types.h>
#include <soc/gpio_sig_map.h>
#include <soc/lcd_cam_struct.h>
#include "config.h"
#include "hm01b0.h"

namespace {
constexpr int N = hm01b0::N, NODE_LINES = 12, NODES = N / NODE_LINES;
constexpr int PARTS = 3;                          // the byte counter has 16 bits, a picture has 104,976 bytes
constexpr size_t PART = size_t(N) * N / PARTS;
static_assert(N % NODE_LINES == 0 && NODES % PARTS == 0, "a part must end where a DMA node ends");
static_assert(NODE_LINES * N <= 4092 && NODE_LINES * N % 4 == 0 && PART <= 65536, "DMA limits");

uint8_t* frame = nullptr;
dma_descriptor_t* nodes = nullptr;
gdma_channel_handle_t dma = nullptr;
bool sensorOn = false;
volatile int parts = 0;

struct Bus {
  bool read(uint16_t r, uint8_t& v) {
    Wire.beginTransmission(hm01b0::ADDR); Wire.write(r >> 8); Wire.write(r & 0xFF);
    if (Wire.endTransmission(false) != 0 || Wire.requestFrom((int)hm01b0::ADDR, 1) != 1) return false;
    v = Wire.read(); return true;
  }
  bool write(uint16_t r, uint8_t v) {
    Wire.beginTransmission(hm01b0::ADDR); Wire.write(r >> 8); Wire.write(r & 0xFF); Wire.write(v);
    return Wire.endTransmission() == 0;
  }
  void sleepMs(uint32_t ms) { delay(ms); }
};

bool IRAM_ATTR onPart(gdma_channel_handle_t, gdma_event_data_t*, void*) { parts = parts + 1; return false; }

void input(int pin, int signal, bool invert) {
  pinMode(pin, INPUT);
  esp_rom_gpio_connect_in_signal(pin, signal, invert);
}

bool waitVsync(int level, uint32_t ms) {
  const uint32_t t0 = millis();
  while (digitalRead(PIN_CAM_VSYNC) != level) if (millis() - t0 > ms) return false;
  return true;
}
}  // namespace

const char* camera::begin() {
  frame = static_cast<uint8_t*>(heap_caps_malloc(size_t(N) * N, MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL));
  nodes = static_cast<dma_descriptor_t*>(heap_caps_calloc(NODES, sizeof(dma_descriptor_t), MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL));
  if (!frame || !nodes) return "memory";

  // 160 MHz / 25 = 6.4 MHz to the sensor. It needs the clock before it answers on I²C.
  periph_module_enable(PERIPH_LCD_CAM_MODULE);
  LCD_CAM.cam_ctrl.val = 0;
  LCD_CAM.cam_ctrl.cam_clkm_div_num = 25;
  LCD_CAM.cam_ctrl.cam_clk_sel = 3;
  LCD_CAM.cam_ctrl.cam_vsync_filter_thres = 4;
  LCD_CAM.cam_ctrl1.val = 0;
  LCD_CAM.cam_ctrl1.cam_rec_data_bytelen = PART - 1;
  LCD_CAM.cam_ctrl1.cam_vsync_filter_en = 1;
  LCD_CAM.cam_ctrl1.cam_clk_inv = CAM_PCLK_INVERT;
  LCD_CAM.cam_rgb_yuv.val = 0;
  LCD_CAM.cam_ctrl.cam_update = 1;
  pinMode(PIN_CAM_MCLK, OUTPUT);
  esp_rom_gpio_connect_out_signal(PIN_CAM_MCLK, CAM_CLK_IDX, false, false);

  static const uint8_t D[8] = {PIN_CAM_D0, PIN_CAM_D1, PIN_CAM_D2, PIN_CAM_D3, PIN_CAM_D4, PIN_CAM_D5, PIN_CAM_D6, PIN_CAM_D7};
  for (int i = 0; i < 8; i++) input(D[i], CAM_DATA_IN0_IDX + i, false);
  input(PIN_CAM_PCLK, CAM_PCLK_IDX, false);
  input(PIN_CAM_HREF, CAM_H_ENABLE_IDX, false);
  input(PIN_CAM_VSYNC, CAM_V_SYNC_IDX, true);     // the sensor's line is high during a picture; the chip expects high between pictures

  gdma_channel_alloc_config_t ac = {};
  ac.direction = GDMA_CHANNEL_DIRECTION_RX;
  if (gdma_new_channel(&ac, &dma) != ESP_OK) { dma = nullptr; return "dma"; }
  gdma_trigger_t trig = {};
  trig.periph = GDMA_TRIG_PERIPH_CAM;
  trig.instance_id = SOC_GDMA_TRIG_PERIPH_CAM0;
  gdma_strategy_config_t strategy = {};           // no owner check: the same nodes are used for every picture
  gdma_rx_event_callbacks_t cb = {};
  cb.on_recv_eof = onPart;
  if (gdma_connect(dma, trig) != ESP_OK || gdma_apply_strategy(dma, &strategy) != ESP_OK ||
      gdma_register_rx_event_callbacks(dma, &cb, nullptr) != ESP_OK) return "dma";

  delay(5);
  Bus bus;
  const hm01b0::Result r = hm01b0::start(bus);
  if (r != hm01b0::OK) return r == hm01b0::ERR_BUS ? "no answer" : r == hm01b0::ERR_ID ? "wrong chip" : "reset";
  sensorOn = true;
  delay(200);                                      // about 6 pictures, for the exposure to settle
  return nullptr;
}

const uint8_t* camera::grab() {
  if (!sensorOn) return nullptr;
  for (int i = 0; i < NODES; i++) {
    nodes[i].dw0.size = NODE_LINES * N;
    nodes[i].dw0.length = 0;
    nodes[i].dw0.suc_eof = 0;
    nodes[i].dw0.owner = DMA_DESCRIPTOR_BUFFER_OWNER_DMA;
    nodes[i].buffer = frame + size_t(i) * NODE_LINES * N;
    nodes[i].next = i + 1 < NODES ? &nodes[i + 1] : nullptr;
  }
  // Arm in the gap between two pictures (20 lines, about 2.3 ms).
  if (!waitVsync(HIGH, 100) || !waitVsync(LOW, 100)) return nullptr;
  LCD_CAM.cam_ctrl1.cam_start = 0;
  gdma_stop(dma);
  gdma_reset(dma);
  LCD_CAM.cam_ctrl1.cam_reset = 1;
  LCD_CAM.cam_ctrl1.cam_reset = 0;
  LCD_CAM.cam_ctrl1.cam_afifo_reset = 1;
  LCD_CAM.cam_ctrl1.cam_afifo_reset = 0;
  LCD_CAM.cam_ctrl1.cam_rec_data_bytelen = PART - 1;
  parts = 0;
  gdma_start(dma, reinterpret_cast<intptr_t>(nodes));
  LCD_CAM.cam_ctrl.cam_update = 1;
  LCD_CAM.cam_ctrl1.cam_start = 1;
  // The receiver waits for a VSYNC edge. The real one has just passed, so make one.
  esp_rom_gpio_connect_in_signal(PIN_CAM_VSYNC, CAM_V_SYNC_IDX, false);
  delayMicroseconds(10);
  esp_rom_gpio_connect_in_signal(PIN_CAM_VSYNC, CAM_V_SYNC_IDX, true);
  const uint32_t t0 = millis();
  while (parts < PARTS && millis() - t0 < 150) delay(1);
  LCD_CAM.cam_ctrl1.cam_start = 0;
  gdma_stop(dma);
  return parts >= PARTS ? frame : nullptr;
}

void camera::end() {
  Bus bus;
  if (sensorOn) hm01b0::standby(bus);
  sensorOn = false;
  if (dma) { gdma_stop(dma); gdma_disconnect(dma); gdma_del_channel(dma); dma = nullptr; }
  LCD_CAM.cam_ctrl1.cam_start = 0;
  LCD_CAM.cam_ctrl.cam_clk_sel = 0;
  LCD_CAM.cam_ctrl.cam_update = 1;
  esp_rom_gpio_connect_out_signal(PIN_CAM_MCLK, SIG_GPIO_OUT_IDX, false, false);
  digitalWrite(PIN_CAM_MCLK, LOW);
  periph_module_disable(PERIPH_LCD_CAM_MODULE);
  heap_caps_free(frame); frame = nullptr;
  heap_caps_free(nodes); nodes = nullptr;
}
