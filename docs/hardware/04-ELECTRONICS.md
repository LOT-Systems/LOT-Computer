# 04 — LOT Tile: Electronics

Document LOT-HW-04 · v0.1 · 2026-12-03

## 1. Block diagram

```
 Rx coil ─► BQ51050B (Qi Rx + charger, 4.2 V CV) ─► LiPo ~100 mAh ─► MAX17048 (gauge, I²C)
                                                     │
                                                     ▼
                                              TPS63802 buck-boost 3.3 V
                                                     │
        ┌──────────────────────── 3V3 ───────────────┼────────────────────────────┐
        ▼                                            ▼                            ▼
  ESP32-S3-MINI-1-N4R2                      LS013B7DH03 (SPI + EXTCOMIN)    BME688 / BMI270 (I²C)
   ├─ SPI2: LCD  (SCK, MOSI, CS, DISP)                                       (BMI270 INT1 → wake)
   ├─ DVP: HM01B0 (D0-D3, PCLK, VSYNC, HSYNC, MCLK) + load switch (camera power gated)
   ├─ GPIO0: COPY dome (RTC wake, ext0)
   ├─ GPIO: camera LED (hard-wired to the camera power rail, so it cannot be bypassed)
   └─ USB D+/D- → pogo pads (factory flash / CDC log)
```

## 2. Pin plan (draft)

| Function | ESP32-S3 GPIO | Note |
|----------|---------------|------|
| COPY button | GPIO0 | Also the strapping/boot pin, so held low at reset → download mode (factory) |
| BMI270 INT1 | GPIO1 | RTC wake (ext1) |
| I²C SDA/SCL | GPIO8 / GPIO9 | BME688 0x76, BMI270 0x68, MAX17048 0x36 |
| LCD SCK/MOSI/CS | GPIO12 / GPIO11 / GPIO10 | SPI2, 2 MHz |
| LCD DISP / EXTCOMIN | GPIO13 / GPIO14 | EXTCOMIN 1 Hz from the ULP or LEDC in sleep |
| CAM D0–D3, PCLK, VSYNC, HSYNC, MCLK | GPIO15–18, 21, 38, 39, 40 | 4-bit mode |
| CAM_PWR_EN | GPIO41 | Load switch; LED on this same rail |
| CHG_STAT (BQ51050B) | GPIO42 | |
| USB D-/D+ | GPIO19 / GPIO20 | Pogo |

## 3. PCB rules (PCBWay)

- 4-layer, 0.6 mm, 1 oz outer / 0.5 oz inner, ENIG, min trace/space 0.1/0.1 mm, via 0.2/0.4.
- Outline 38.2 × 38.2 mm (1.0 mm wall clearance), R2.2 corners. Camera cutout 6 × 6 mm.
- **Antenna keep-out.** No copper on any layer under the module antenna. The keep-out extends to the board edge in the glass strip.
- The BME688 sits near the vent with a thermal slot around it, away from the ESP32 and the charger (self-heating skews temperature).
- Panelise 4-up with V-score and tooling rails for PCBA.

## 4. Tools

KiCad 8. The project will live in `docs/hardware/pcb/` (session 03+). PCBWay accepts KiCad
exports directly (Gerber X2, centroid, BOM CSV in the [bom-pcbway.csv](bom-pcbway.csv) format).
