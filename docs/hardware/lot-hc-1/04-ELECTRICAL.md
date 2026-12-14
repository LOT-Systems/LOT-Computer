---
title: "LOT HC-1 — Electrical Architecture"
subtitle: "LOT Hardware Computer · Doc 04 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 04 · ELECTRICAL ARCHITECTURE

```
DOCUMENT   HC1-04 / ELEC          REV   A
CORE       ESP32-S3 (dual LX7, 240 MHz, vector ext. for on-device AI)
POWER      ~120 mAh LiPo · Qi 5 W RX limited to ~60 mA charge
```

## 01 · Block diagram

```
         Qi field
            |
        [L1 coil]──[U4 BQ51050B Qi RX + charger]──[BT1 LiPo 120 mAh]
                                                     |  [U6 fuel gauge]
                                                     v
                                          [U5 TPS63802 3.3 V]
                                                     |
   ┌─────────────────────────────────────────────────┼──────────────┐
   │                    U1 ESP32-S3FH4R2             │              │
   │  SPI ──────────> DS1 Sharp Memory LCD (EXTCOMIN via RTC timer)  │
   │  DVP 8-bit ───── CAM1 HM01B0 (power-gated, load switch)        │
   │  I2C ─────────── U2 BME688 · U3 BMI270 · U6 gauge              │
   │  GPIO (RTC) ──── SW1 COPY (wake source)                        │
   │  GPIO ────────── LRA1 haptic driver (N-FET)                    │
   │  RF ──────────── ANT1 chip antenna (under glass)               │
   └─────────────────────────────────────────────────────────────────┘
```

## 02 · Pin plan (draft, to be frozen in S3)

| Signal | ESP32-S3 GPIO | Note |
|--------|---------------|------|
| LCD_SCK / MOSI / CS | 12 / 11 / 10 | SPI2, 1 MHz is enough |
| LCD_EXTCOMIN | 9 | 1 Hz toggle from ULP during sleep |
| LCD_DISP | 8 | Display on/off |
| I2C_SDA / SCL | 4 / 5 | 400 kHz |
| IMU_INT1 | 6 (RTC) | Tap / face-down wake |
| BTN_COPY | 7 (RTC) | Active-low, 10 k pull-up, ext0 wake |
| CAM_D0–D7, PCLK, VSYNC, HSYNC | 13–21, 38, 39 | DVP; HM01B0 8-bit mode. Uses GPIO19/20 (native USB) — no USB on device |
| CAM_MCLK | 40 | LEDC clock out to HM01B0 |
| UART0 TX / RX | 43 / 44 | Factory flash + log, pogo pads only |
| CAM_EN | 41 | Load switch, camera fully off by default |
| HAPTIC | 42 | PWM to FET |
| CHG_STAT | 2 | From BQ51050B |
| Strapping/boot | 0, 3, 45, 46 | Keep free, pads to test fixture |

## 03 · Power budget (target ≥ 14 days per charge)

| State | Current | Time per day | mAh/day |
|-------|--------:|-------------:|--------:|
| Deep sleep (RTC + LCD static + BME idle) | 25 µA | ~23.9 h | 0.60 |
| Wake + Wi-Fi fetch (every 15 min, ~2.0 s @ 110 mA avg) | 110 mA | 96 × 2 s | 5.87 |
| BME688 forced-mode sample (with each wake) | 1 mA | 96 × 0.2 s | 0.01 |
| COPY press + POST (10 / day) | 120 mA | 10 × 2.5 s | 0.83 |
| Camera tag (opt-in, 5 / day) | 40 mA | 5 × 1.5 s | 0.08 |
| Haptic buzz (10 / day) | 60 mA | 10 × 0.3 s | 0.05 |
| **Total** | | | **≈ 7.4 mAh/day** |

120 mAh × 0.9 usable ÷ 7.4 ≈ **14.6 days**. Night mode (no fetch 23:00–07:00)
pushes this to ~20 days. Wi-Fi association time is the dominant term:
firmware caches BSSID/channel and uses a static IP option to keep wakes ≤1.5 s.

## 04 · RF + certification notes

- Bare ESP32-S3 chip ⇒ the product is an intentional radiator needing its
  own FCC/IC/CE radio tests. Module path is cheaper but thicker (Risk R3).
- Antenna under glass, 3 mm from steel; matching network π-pad on PCB.

## 05 · Safety

- Battery: protection IC + NTC on pack; BQ51050B thermal foldback; charge
  disabled above 45 °C cell temp.
- ESD: TVS on button line (the steel pin is a touch path).
- Steel shell bonded to GND through 1 MΩ ‖ 1 nF (ESD bleed, avoids
  antenna detuning by floating metal).
