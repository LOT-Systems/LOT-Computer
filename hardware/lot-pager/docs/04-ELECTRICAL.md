# LOT Pager · SQUARE-01 — Electrical Design

**Doc:** HW-04 · **Rev:** 0.1 · **Date:** 2026-12-07

## 1. Block diagram

```
 Qi field ─► L1 coil ─► U4 BQ51050B (Qi RX + Li-ion CC/CV) ─► BT1 LiPo 80 mAh ─┬─► U5 MAX17048 (gauge, I2C)
                         │ CHG_n ─► GPIO6                                       │
                         │ TS ◄── NTC 10k on cell                               ▼
                                                                    U6 TPS62840 buck → 3V3
                                                                               │
     ┌─────────────────────────────────────────────────────────────────────────┤
     ▼                    ▼                     ▼                 ▼            ▼
 U1 ESP32-S3-MINI-1   LCD1 LS013B7DH03     U2 BME688        U3 BMI270     U7 load switch ─► CAM1 GC0308
  Wi-Fi/BLE           SPI + EXTCOMIN       I2C 0x77         I2C 0x68                         DVP 8-bit
  GPIO4 ◄─ SW1 Copy   GPIO8–12             GPIO1/2          INT ─► GPIO7
  GPIO5 ─► Q1 ─► M1 ERM
```

## 2. Power

| Rail | Source | Load | Notes |
|---|---|---|---|
| VBAT 3.0–4.2 V | BT1 via BQ51050B | everything | BQ51050B charges directly from Qi; no USB charging path in Rev A |
| 3V3 | TPS62840, 750 mA | ESP32-S3 (peaks ~350 mA TX), LCD, sensors | 60 nA Iq — the reason for this part |
| 3V3_CAM | TPS22916 load switch | GC0308 (≈ 25 mA) | off in sleep; camera fully unpowered |
| Charge current | BQ51050B ILIM | 80 mA (1 C) | set ILIM resistor for ≤ 1 C; TS NTC on cell |

Brown-out (Phase 1 firmware task, not yet coded): refuse Wi-Fi below 3.45 V (MAX17048 VCELL) and show "Charge me".

## 3. Pin map (ESP32-S3-MINI-1) — source of truth: `firmware/include/pins.h`

| GPIO | Net | Dir | Note |
|---|---|---|---|
| 1 / 2 | I2C SDA / SCL | bi | 400 kHz; BME688, BMI270, MAX17048, GC0308 SCCB; 4.7 k pull-ups |
| 4 | BTN_COPY_n | in | RTC GPIO → ext0 wake; 100 k pull-up, ESD diode |
| 5 | HAPTIC | out | Q1 gate, 100 k pull-down |
| 6 | CHG_n | in | BQ51050B CHG, open drain |
| 7 | IMU_INT1 | in | RTC GPIO, tap-to-wake (Phase 5) |
| 8 | LCD_EXTCOMIN | out | 1 Hz VCOM |
| 9 | LCD_DISP | out | display enable |
| 10 / 11 / 12 | LCD_CS / MOSI / SCK | out | SPI, 2 MHz |
| 13,14,16,17,18,38,39,40 | CAM_D3,D4,D0,D1,D2,D5,D6,D7 | in | DVP data |
| 15 | CAM_XCLK | out | 20 MHz |
| 21 | CAM_PWDN | out | |
| 41 / 42 / 47 | CAM_VSYNC / HREF / PCLK | in | |
| 19 / 20 | USB D− / D+ | bi | to test pads only (factory flash + provisioning jig) |
| 0, EN | BOOT / RESET | in | to test pads |

## 4. PCB

- **4-layer, 0.6 mm FR-4**, ENIG. Stack: L1 signal / L2 GND / L3 3V3 + VBAT / L4 signal.
- Outline 30 × 36 mm with a battery cut-out strategy: components on **top only** under the LCD area
  (passives ≤ 0.3 mm); ESP32 module and camera live in the 10 mm strip beside/below the cell.
- **Antenna keep-out:** the MINI-1 PCB antenna overhangs the board edge by 0 mm and points at the
  bezel slit; **no copper, no steel, no battery within 5 mm** of the antenna on any layer. The glass
  window must cover the antenna footprint. EVT will measure TRP / RSSI with both shells fitted.
- Qi coil sits above the PCB with the ferrite sheet between them.
- 8 test pads on the bottom side on a 2.54 mm grid for the pogo jig.

## 5. AI-grade sensors (requirement 15)

| Sensor | "AI" capability used | Phase |
|---|---|---|
| **BME688** | Bosch BME AI-Studio trains gas-scan classifiers (e.g. "coffee brewing", "stale air"), deployed via BSEC2 | 1 = raw T/RH/P/gas; 5 = BSEC2 + trained classes |
| **BMI270** | On-chip wrist/any-motion/tap features, no MCU needed | 5 = tap-to-wake, flip-to-dismiss |
| **GC0308 + ESP-DL** | Person-presence detection on the ESP32-S3 vector unit | 5 = wake screen when someone looks |

## 6. Schematic/layout deliverables (next session)

KiCad 8 project `hardware/lot-pager/pcb/` → Gerbers + BOM CSV + pick-and-place CSV in PCBWay format.
