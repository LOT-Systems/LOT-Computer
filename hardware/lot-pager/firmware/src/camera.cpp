// LOT·PAGER camera driver: GC0308 (Rev A dev kit: OV2640) over DVP via esp32-camera.
#include "camera.h"

#if LOT_CAMERA
#include <esp_camera.h>
#include "pins.h"

static camera_fb_t* fb = nullptr;

static bool lot_camera_start() {
  camera_config_t c = {};
  c.pin_pwdn = CAM_PIN_PWDN;   c.pin_reset = CAM_PIN_RESET; c.pin_xclk = CAM_PIN_XCLK;
  c.pin_sccb_sda = PIN_I2C_SDA; c.pin_sccb_scl = PIN_I2C_SCL;   // shares the sensor I2C bus
  c.pin_d7 = CAM_PIN_D7; c.pin_d6 = CAM_PIN_D6; c.pin_d5 = CAM_PIN_D5; c.pin_d4 = CAM_PIN_D4;
  c.pin_d3 = CAM_PIN_D3; c.pin_d2 = CAM_PIN_D2; c.pin_d1 = CAM_PIN_D1; c.pin_d0 = CAM_PIN_D0;
  c.pin_vsync = CAM_PIN_VSYNC; c.pin_href = CAM_PIN_HREF; c.pin_pclk = CAM_PIN_PCLK;
  c.xclk_freq_hz = 20000000;
  c.ledc_timer = LEDC_TIMER_1;  c.ledc_channel = LEDC_CHANNEL_1;   // channel 0 = piezo
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_QVGA;
  c.jpeg_quality = 14;
  c.fb_count = 1;
  c.fb_location = CAMERA_FB_IN_PSRAM;
  c.grab_mode = CAMERA_GRAB_LATEST;
  return esp_camera_init(&c) == ESP_OK;
}

bool lot_camera_capture(const uint8_t** jpg, size_t* len) {
  if (!lot_camera_start()) return false;
  fb = esp_camera_fb_get();
  if (!fb) { esp_camera_deinit(); return false; }
  *jpg = fb->buf; *len = fb->len;
  return true;
}

void lot_camera_release() {
  if (fb) { esp_camera_fb_return(fb); fb = nullptr; }
  esp_camera_deinit();          // power-gate via TPS22916 follows in board code
}
#else
bool lot_camera_capture(const uint8_t**, size_t*) { return false; }
void lot_camera_release() {}
#endif
