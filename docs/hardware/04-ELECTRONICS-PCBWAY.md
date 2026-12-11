<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Electronics and PCBWay Order Specification

| Field | Value |
|---|---|
| Document | HW-04 · Electronics, schematic blocks, PCBWay order |
| Revision | A · 2026-12-11 |
| EDA | KiCad 9 (open source; PCBWay has a KiCad plugin for one-click quote) |

## 1. Block diagram

```
 Qi coil ─▶ BQ51050B ──VBAT──▶ LiPo 90 mAh ─▶ MAX17048 (I²C)
                 │                 │
                 └─ CHG/PG ─▶ GPIO └─▶ TPS62840 ─▶ 3V3 rail
                                                 │
   ┌──────────────── ESP32-S3-MINI-1-N4R2 ───────┴───────────────┐
   │ SPI  ─▶ LS013B7DH03 memory LCD (SCLK, SI, SCS, EXTCOMIN)    │
   │ DVP8 ─▶ HM0360 camera (PCLK, VSYNC, HREF, D0–D7, XCLK*)     │
   │ I²C  ─▶ BME688 · BMI270 · MAX17048 · HM0360 SCCB            │
   │ GPIO ─▶ Copy dome (RTC GPIO, wake source), piezo driver     │
   │ USB/UART pads ─▶ Tag-Connect TC2030 (factory)               │
   └─────────────────────────────────────────────────────────────┘
   *HM0360 can run from its own oscillator; XCLK from the S3 is optional.
```

## 2. Pin map (draft, ESP32-S3-MINI-1)

| Signal | GPIO | Notes |
|---|---|---|
| LCD_SCLK / LCD_SI / LCD_SCS | 12 / 11 / 10 | SPI2, 1 MHz |
| LCD_EXTCOMIN | 9 | 1 Hz VCOM toggle, driven by the ULP while asleep, or EXTMODE=L for software VCOM |
| LCD_DISP | 46 | Display on |
| I2C_SDA / I2C_SCL | 8 / 18 | 400 kHz, 2.2 kΩ pull-ups to 3V3 |
| CAM_D0–D7 | 39, 40, 41, 42, 1, 2, 47, 48 | DVP |
| CAM_PCLK / VSYNC / HREF | 13 / 14 / 21 | n/a |
| CAM_PWDN | 3 | Camera power gate (load switch TPS22916) |
| BTN_COPY | 4 | RTC GPIO, ext0 wake, active low |
| PIEZO | 5 | LEDC PWM through a small N-MOSFET |
| CHG_N / PG_N | 6 / 7 | From BQ51050B |
| IMU_INT | 15 | BMI270 any-motion and orientation, ext1 wake |
| USB D− / D+ | 19 / 20 | Pads only (factory) |

## 3. Power budget (target)

| Mode | Current | Duty | mAh/day |
|---|---|---|---|
| Deep sleep (S3 RTC + TPS62840 + LCD static + BME688 sleep + IMU low-power) | ≈ 22 µA | 24 h | 0.53 |
| Poll wake (Wi-Fi connect, TLS, GET, redraw) ≈ 2.5 s @ 95 mA avg | n/a | 96 × day | 6.3 |
| BME688 forced read every 15 min (with poll) | n/a | n/a | 0.1 |
| Copy press (≈ 5/day, 3 s each) | n/a | n/a | 0.4 |
| Photo copy (≈ 1/day, 4 s @ 140 mA) | n/a | n/a | 0.16 |
| **Total** | | | **≈ 7.5 mAh/day → about 11 days on 90 mAh (about 8 days real-world)** |

Levers: the server sends `n` (next-poll seconds), so it can stretch the poll to 30–60 min at night.
Wi-Fi fast reconnect (stored BSSID/channel plus a static-IP option) cuts the wake to about 1.2 s.

## 4. Qi charging notes

- BQ51050B charges at 4.20 V. Set ILIM to about 90 mA (1 C) and the termination current to 10 %.
- Thermal: the NTC on the BQ51050B TS pin is bonded to the battery. Charging stops above 45 °C.
- Foreign-object detection is handled by the transmitter. Use only WPC-certified pads in the box.

## 5. PCBWay order checklist

**Bare board (PCB):**

| Parameter | Value |
|---|---|
| Layers | 4 (HDI, 1+2+1, laser microvias L1–L2, L3–L4) |
| Thickness | 0.6 mm |
| Size | 38 × 38 mm, routed outline + 2 internal cut-outs (camera, module) |
| Min trace/space | 3/3 mil |
| Surface | ENIG (needed for the metal-dome contact) |
| Mask/silk | Matte black / white |
| Impedance | 50 Ω on the antenna feed is inside the module, so none is needed on the board |
| Panel | 2 × 3 with breakaway rails and fiducials, for PCBA |

**PCBA (turnkey):** upload `LOT-P1_BOM.csv`, `LOT-P1_CPL.csv` (pick-and-place) and Gerbers. Double-sided
reflow. 0201 passives. X-ray inspection for the module and the BQ51050B. Conformal coat: none (the sealed shell protects the board).

**Files PCBWay needs:** Gerbers (RS-274X), drill (Excellon), BOM (MPN + designators), CPL, assembly
drawing PDF, STEP of the board (for the CNC fit check).

**Other PCBWay services used:**
- CNC machining (316L front frame, back plate, button cap) plus mirror polishing and laser marking.
- FPC for the Qi ring coil and, if needed, the LCD flex extension.

## 6. Test points and factory test

- TP1–TP6: VBAT, 3V3, GND, EN, IO0, UART TX/RX on a Tag-Connect footprint.
- Factory test firmware (HW-05 §7) checks: I²C scan (BME688 0x77, BMI270 0x68, MAX17048 0x36, HM0360 0x24),
  LCD pattern, camera frame CRC, Wi-Fi RSSI against a golden AP, button, piezo, Qi charge detect.
