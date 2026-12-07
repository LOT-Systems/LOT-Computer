// GC0308 camera — Phase 2 (see docs/09-ROADMAP.md). Compiled but not called by main.cpp yet.
// Intended uses: (a) on-device presence detection (ESP-DL) to wake the screen,
// (b) long-press + hold capture → JPEG uploaded with a "Copy" to the Log tab.
#include <Arduino.h>
#include "esp_camera.h"
#include "pins.h"

bool cameraBegin() {
  camera_config_t c = {};
  c.pin_pwdn = PIN_CAM_PWDN; c.pin_reset = -1; c.pin_xclk = PIN_CAM_XCLK;
  c.pin_sccb_sda = PIN_CAM_SIOD; c.pin_sccb_scl = PIN_CAM_SIOC;
  c.pin_d0 = PIN_CAM_D0; c.pin_d1 = PIN_CAM_D1; c.pin_d2 = PIN_CAM_D2; c.pin_d3 = PIN_CAM_D3;
  c.pin_d4 = PIN_CAM_D4; c.pin_d5 = PIN_CAM_D5; c.pin_d6 = PIN_CAM_D6; c.pin_d7 = PIN_CAM_D7;
  c.pin_vsync = PIN_CAM_VSYNC; c.pin_href = PIN_CAM_HREF; c.pin_pclk = PIN_CAM_PCLK;
  c.xclk_freq_hz = 20000000; c.ledc_timer = LEDC_TIMER_1; c.ledc_channel = LEDC_CHANNEL_1;
  c.pixel_format = PIXFORMAT_GRAYSCALE; c.frame_size = FRAMESIZE_QVGA;
  c.fb_count = 1; c.fb_location = CAMERA_FB_IN_PSRAM; c.grab_mode = CAMERA_GRAB_LATEST;
  c.sccb_i2c_port = 0;
  return esp_camera_init(&c) == ESP_OK;
}

void cameraEnd() { esp_camera_deinit(); digitalWrite(PIN_CAM_PWDN, HIGH); }
