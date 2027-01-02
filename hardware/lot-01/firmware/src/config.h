// LOT-01 pin map + constants. Rev A schematic: docs/hardware/03-ELECTRONICS-PCB.md
#pragma once

// --- Server ---------------------------------------------------------------
#define LOT_HOST            "lot-systems.com"
#define LOT_API_BASE        "/api/device/v1"
#define LOT_PULL_AI         1          // ask server for AI note when no rule/queue msg
#define LOT_TAP_WAKE        1          // double tap = check for a note now (motion.h). 0 switches it off

// --- Timing ---------------------------------------------------------------
#define DEFAULT_POLL_S      900        // 15 min; server may override with "n"
#define MSG_HOLD_S          (6 * 3600) // keep last note on screen (memory LCD holds at ~µW)
#define WIFI_TIMEOUT_MS     8000
#define HTTP_TIMEOUT_MS     6000
#define PAIR_WINDOW_MS      120000     // how long an unpaired device looks for the pairing code before it sleeps

// --- Pins (ESP32-S3-PICO-1; GPIO26-37 reserved for in-package flash/PSRAM) --
#define PIN_BUTTON          7          // "Copy" — RTC GPIO, wake source (active low). Not GPIO 0: held at power-up, that starts the ROM loader (S15)
#define PIN_HAPTIC          1          // LRA driver enable (DRV2603 EN) / ERM MOSFET gate
#define PIN_HAPTIC_PWM      48         // DRV2603 PWM: sets the motor voltage, see haptic.h (S13)
#define LEDC_HAPTIC_CH      2          // not 1: channels 0 and 1 share a timer, and channel 0 may run the 1 Hz screen clock
#define PIN_LCD_SCK         4
#define PIN_LCD_MOSI        5
#define PIN_LCD_CS          6          // Sharp memory LCD SCS is ACTIVE HIGH
#define PIN_LCD_DISP        0          // boot strapping pin, must be high at power-up: nothing may pull it low. LOW = all-white screen; held HIGH in deep sleep (main.cpp SLEEP_PINS)
#define PIN_LCD_EXTCOMIN    8          // behind R15: INPUT while the RTC gives 1 Hz (FW-03). LEDC 1 Hz only if the RTC is missing
#define LEDC_VCOM_CH        0
#define PIN_I2C_SDA         2          // BME688 + BQ25120A + PTX30W/BQ51003 status
#define PIN_I2C_SCL         3
#define PIN_CHG_INT         9          // BQ25120A /INT
#define PIN_CAM_TRIG        10         // HM01B0 frame trigger, keep LOW. The module has no power-down pin (S12)
#define PIN_ACC_INT         11         // LIS2DUX12 INT1 — RTC GPIO, active low, double-tap wake (FW-09)
// HM01B0 8-bit DVP on the LCD_CAM peripheral (Rev A; GPIO19/20 stay USB test pads)
#define PIN_CAM_D0          12
#define PIN_CAM_D1          13
#define PIN_CAM_D2          14
#define PIN_CAM_D3          15
#define PIN_CAM_D4          16
#define PIN_CAM_D5          17
#define PIN_CAM_D6          18
#define PIN_CAM_D7          21
#define PIN_CAM_PCLK        38
#define PIN_CAM_VSYNC       39
#define PIN_CAM_HREF        40
#define PIN_CAM_MCLK        41
#define CAM_PCLK_INVERT     0          // 1 if the first pictures show speckle: samples on the other clock edge (doc 10, 3.14)
#define PIN_CHG_CD          47         // BQ25120A /CD: HIGH = I²C on battery, LOW = charge enabled on dock
#define PIN_NFC_IRQ         42         // PTX30W IRQ (status; dock detect is PIN_CHG_INT)
// Battery: read BQ25120A VBMON over I2C (Rev 0 VBAT_ADC divider removed in Rev A)

// --- Display --------------------------------------------------------------
#define LCD_W               128
#define LCD_H               128
#define LCD_ROTATION        1          // LCD lies on its side in the body (doc 06 §5). 1 or 3: set by the flex exit side, check on EVT
#define MSG_MAX             64

// --- NVS keys -------------------------------------------------------------
#define NVS_NS              "lot01"
#define NVS_SSID            "ssid"
#define NVS_PASS            "pass"
#define NVS_TOKEN           "token"
#define NVS_LAST_ID         "mid"
#define NVS_LAST_TXT        "mtxt"
#define NVS_COPYQ           "copyq"    // Copy presses not sent yet, see copy_queue.h (FW-20)
#define NVS_FW_TRY          "fwtry"    // "<version>:<attempts>" of the last firmware update (FW-06)
