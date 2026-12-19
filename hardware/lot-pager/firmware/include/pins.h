// LOT Pager — EVT pin map (ESP32-S3FH4R2). Must match docs/hardware/lot-pager/05-ELECTRICAL.md §4
#pragma once

#if defined(LOT_DEVKIT)
// ESP32-S3-DevKitC-1 bring-up wiring
#define PIN_SPI_SCK      12
#define PIN_SPI_MOSI     11
#define PIN_LCD_CS       10
#define PIN_LCD_EXTCOMIN 9
#define PIN_LCD_DISP     8
#define PIN_I2C_SDA      4
#define PIN_I2C_SCL      5
#define PIN_BUTTON       0      // BOOT button doubles as "Copy"
#define PIN_HAPTIC       7
#define PIN_CHG_STAT     6
#else
// EVT PCB
#define PIN_SPI_SCK      12
#define PIN_SPI_MOSI     11
#define PIN_LCD_CS       10
#define PIN_LCD_EXTCOMIN 9
#define PIN_LCD_DISP     8
#define PIN_I2C_SDA      1
#define PIN_I2C_SCL      2
#define PIN_BUTTON       3      // "Copy" — KXT3 dome, active-low, RTC-capable wake pin
#define PIN_HAPTIC       14     // ERM via N-MOSFET
#define PIN_CHG_STAT     21     // BQ51050B CHG (open-drain, low = charging)
#define PIN_IMU_INT      13     // BMI270 INT1 (wake on lift/tap)
// Camera (HM0360, 8-bit DVP)
#define PIN_CAM_PCLK     39
#define PIN_CAM_VSYNC    40
#define PIN_CAM_HSYNC    41
#define PIN_CAM_XCLK     42
#define PIN_CAM_D0       15
#define PIN_CAM_D1       16
#define PIN_CAM_D2       17
#define PIN_CAM_D3       18
#define PIN_CAM_D4       38
#define PIN_CAM_D5       47
#define PIN_CAM_D6       48
#define PIN_CAM_D7       45
#define PIN_CAM_PWDN     46
#endif

#define I2C_ADDR_BME688   0x76
#define I2C_ADDR_MAX17048 0x36
#define I2C_ADDR_BMI270   0x68
#define I2C_ADDR_HM0360   0x24
