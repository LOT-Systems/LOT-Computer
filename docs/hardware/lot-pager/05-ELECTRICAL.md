# 05 — LOT Pager: Electrical

## 1. Block diagram

```
            Qi field (via glass)
                  │
             ┌────▼─────┐   VBAT 3.0–4.2 V   ┌───────────┐ 3V3  ┌──────────────────────┐
  L1 ring ──►│ BQ51050B │──────────┬────────►│ TPS62840  │─────►│ ESP32-S3FH4R2        │
  coil       │ Rx+charge│          │         │ buck 3.3V │      │  Wi-Fi/BLE ─ ANT1    │
             └──┬───────┘       ┌──▼──┐      └───────────┘      │  SPI ─► DSP1 LCD     │
            CHG │ (GPIO21)      │ BT1 │                         │  I²C ─► BME688 0x76  │
                ▼               │100mA│◄── MAX17048 (I²C 0x36)  │        BMI270 0x68   │
                                └─────┘                         │        MAX17048 0x36 │
                                                                │  DVP ─► HM0360 CAM   │
                                                                │  GPIO3 ◄─ SW1 COPY   │
                                                                │  GPIO14 ─► Q1 ─► ERM │
                                                                │  USB D+/D- ─► pads   │
                                                                └──────────────────────┘
```

## 2. Key parts

| Function | Part | Why |
|---|---|---|
| SoC | ESP32-S3FH4R2 | Flash and PSRAM in-package, so no external memory. Has a DVP camera interface and native USB for factory flashing. Arduino and ESP-IDF support |
| Display | Sharp LS013B7DH03 | Holds its image at about 10 µW. Readable in sunlight. Silver-grey look |
| Weather + air | Bosch BME688 | T / RH / P plus a gas sensor with BSEC2 and BME AI-Studio classification (AI-grade) |
| Motion | Bosch BMI270 | Raises a wake interrupt on lift or tap. On-chip gesture AI |
| Camera | Himax HM0360 | Always-on AI vision sensor, sub-mW motion detection, VGA mono |
| Charging | TI BQ51050B | Qi v1.2 receiver with an integrated 1-cell charger in one WCSP |
| Gauge | MAX17048 | Battery % with no sense resistor |
| Regulator | TPS62840 | 60 nA quiescent current, 750 mA peak for Wi-Fi TX |

## 3. PCB

* 36.0 × 36.0 mm, 4 layers, 0.6 mm, HDI (laser microvias L1–L2), ENIG.
* Stack: L1 signal/components · L2 GND · L3 power/signal · L4 display side, mostly GND flood.
* RF: 50 Ω CPWG to ANT1 at the board edge under the glass. Keep-out ≥ 3 mm from steel on all sides of the antenna. Pi-match (0201 DNP footprints).
* Thermal: a slot around the BME688 island keeps SoC heat away.
* Test pads (Ø0.8 mm, bottom): 3V3, GND, VBAT, USB D+, USB D−, EN, GPIO0 (boot), CHG. They feed the EOL pogo fixture.

## 4. Pin map (EVT); must match `firmware/include/pins.h`

| Signal | GPIO | Notes |
|---|---|---|
| LCD SCK / MOSI / CS | 12 / 11 / 10 | SPI at 2 MHz |
| LCD EXTCOMIN / DISP | 9 / 8 | EXTCOMIN toggles at 1 Hz from the ULP during deep sleep |
| I²C SDA / SCL | 1 / 2 | 400 kHz, 4.7 kΩ pull-ups to 3V3 |
| COPY button | 3 | Active-low. RTC GPIO, so it can wake from deep sleep (ext0) |
| IMU INT1 | 13 | ext1 wake |
| ERM drive | 14 | N-MOSFET low-side, flyback diode |
| Charge status | 21 | BQ51050B CHG, open-drain |
| CAM PCLK / VSYNC / HSYNC / XCLK | 39 / 40 / 41 / 42 | DVP |
| CAM D0–D7 | 15, 16, 17, 18, 38, 47, 48, 45 | |
| CAM PWDN | 46 | Camera off by default |
| USB D− / D+ | 19 / 20 | Factory flash / provisioning only (test pads) |

## 5. Power budget

| State | Current | Time per cycle |
|---|---|---|
| Deep sleep (RTC + ULP EXTCOMIN + LCD hold + BMI270 low-power + gauge) | ≈ 25 µA | — |
| Wake → Wi-Fi associate → TLS → GET /next → sleep | ≈ 90 mA average | ≈ 3.0 s |
| Telemetry add-on (BME688 forced mode + POST) | +≈ 10 mA | +0.5 s |
| Haptic pulse | 70 mA | 0.3 s |

## 6. Battery life (100 mAh, 85 % usable = 85 mAh)

| Poll schedule | Wakes/day | mAh/day | Days |
|---|---|---|---|
| 5 min, all day | 288 | 22.2 | 3.8 |
| **10 min day / 30 min night (default, server-controlled)** | **112** | **9.0** | **≈ 9.4** |
| 15 min, all day | 96 | 7.8 | 10.9 |

Calculation: each wake costs 90 mA × 3 s = 0.075 mAh. Sleep costs 0.025 mA × 24 h = 0.6 mAh/day. Copy presses and telemetry add about 0.5 mAh/day. Target at G-2: **≥ 6 days measured**, which leaves a margin for poor Wi-Fi.
