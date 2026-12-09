<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Electrical Design

**Doc:** LOT-HW-05-ELEC · **Rev:** A (2026-12-09)

## 1. Block diagram

```
 Qi field ─► L1 coil ─► U5 BQ51050B ──VBAT──┬─► U6 TPS62840 ─► 3V3 rail
                         (CC/CV 4.20 V,      │                   ├─ U1 ESP32-S3-PICO-1
                          ICHG = 70 mA (S)   │                   ├─ DS1 Memory LCD (3 V supply)
                          /140 mA (T))       │                   ├─ U2 BME688 · U3 BHI260AP · U4 VEML6035
                                             │                   └─ CAM1 HM0360 (load switch, off by default)
                         BT1 LiPo ───────────┤
                                             ├─► U7 MAX17048 (fuel gauge, I²C)
                                             └─► U8 DRV2605L ─► M1 coin ERM
```

Note: the LS013B7DH03 runs from 3 V (VDD 3.0 V typical). Its EXTCOMIN toggle comes from the ESP32 RTC GPIO at 1 Hz, which keeps working in deep sleep through the ULP coprocessor.

## 2. ESP32-S3 pin map (draft)

| Function | GPIO | Notes |
|---|---|---|
| LCD SCLK / SI / SCS | 12 / 11 / 10 | SPI2, 2 MHz |
| LCD EXTCOMIN | 14 (RTC) | ULP toggles at 1 Hz |
| LCD DISP | 13 | |
| I²C SDA / SCL | 8 / 9 | 400 kHz, pull-ups 4.7 k |
| COPY key | 0 (RTC) | ext0 wake, active low, 10 ms debounce |
| BHI260AP INT | 4 (RTC) | ext1 wake (pick-up gesture) |
| BQ51050B CHG / PGOOD | 5 / 6 (RTC) | wakes on charge start |
| CAM D0–D7 | 15–18, 38–41 | DVP 8-bit |
| CAM PCLK / VSYNC / HREF / XCLK | 42 / 47 / 48 / 21 | XCLK 12 MHz |
| CAM_EN (load switch) | 7 | |
| DRV2605L EN | 2 | |
| USB D− / D+ | 19 / 20 | test pads only (factory flash and JTAG) |

## 3. Power budget

| State | Current | Time per day (10-min poll) | mAh/day |
|---|---|---|---|
| Deep sleep: RTC + ULP + LCD hold + sensors idle | 18 µA | ~23.7 h | 0.43 |
| Wi-Fi wake (fast reconnect, TLS resume, GET inbox) | ~95 mA avg × 1.6 s | 144 × | 6.08 |
| Sensor capsule upload (every 30 min, bundled with a wake) | +0.3 s | 48 × | 0.38 |
| Haptic + display redraw per notification | 60 mA × 0.4 s | ~12 × | 0.08 |
| COPY / camera events | ~120 mA × 3 s | ~5 × | 0.50 |
| **Total** | | | **≈ 7.5 mAh/day** |

* **Build S (70 mAh):** about 9 days at 10-min poll, about 5 days at 5-min poll.
* **Build T (140 mAh):** about 18 days at 10-min poll.
* **Live mode while on the Qi pad:** Wi-Fi stays connected with a long-poll (≤ 30 s latency). No battery is used.

## 4. PCB

* 4-layer, 0.50 mm FR-4, 1 oz outer copper, ENIG, 0.1/0.1 mm trace/space, laser micro-vias 0.1 mm (HDI 1+N+1). The PICO-1 LGA fan-out needs it.
* Outline: 38.6 × 38.6 mm with R3.5 corners, a 9 × 9 mm camera cutout and a keep-out above the coil, so **no copper pour** under L1.
* Antenna keep-out: 6 × 4 mm in the top-right corner, matched with a π network (tune on the DVT board in the closed housing).
* Test pads: VBAT, 3V3, GND, EN, IO0, TXD, RXD, USB D±. Pogo spacing 1.27 mm on the underside, reachable before the battery goes in.

## 5. Schematic deliverables (next session)

KiCad 9 project at `hardware/pcb/LOT-HW-01/`: schematic, layout, gerbers, BOM CSV in PCBWay format, centroid file.
