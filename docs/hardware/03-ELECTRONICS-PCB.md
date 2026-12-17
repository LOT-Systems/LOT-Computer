# 03 · Electronics and PCB (PCBWay): LOT-01

## 1. Block diagram

```
                ┌──────────── NFC loop (around display, under glass)
                │
           ┌────▼────┐ VRECT  ┌───────────┐  VBAT  ┌──────────┐
           │ PTX30W  ├───────►│ BQ25120A  ├───────►│ Li-Po    │ 2.0 mm, 45–60 mAh
           │ NFC WLC │  I²C   │ chg+buck  │        └──────────┘
           └─────────┘        │ 3.3 V sys │
                              └─────┬─────┘
           3V3 ─────────────────────┼──────────────────────────────┐
                                    │                              │
   ┌──────────┐ SPI  ┌──────────────▼─────────────┐ DVP/1-bit ┌────▼─────┐
   │ LS013B7  │◄─────┤  ESP32-S3-PICO-1-N8R8      ├◄─────────┤ HM01B0   │
   │ DH03 LCD │      │  Wi-Fi/BLE → chip antenna  │          │ camera   │
   └────▲─────┘      └──┬────┬────┬────┬─────────┘          └──────────┘
        │ EXTCOMIN 1 Hz │I²C │GPIO│GPIO│
   ┌────┴─────┐  ┌──────▼┐ ┌─▼──┐ ┌▼──────────┐
   │ RV-3028  │  │BME688 │ │KMR2│ │DRV2603+LRA│
   │ RTC CLKO │  │LIS2DUX│ │Copy│ │ pager buzz│
   └──────────┘  └───────┘ └────┘ └───────────┘
```

## 2. Pin map (Rev A, Session 03, matches `firmware/src/config.h`)

The source of truth is [`hardware/lot-01/pcb/rev-a-pinmap.csv`](../../hardware/lot-01/pcb/rev-a-pinmap.csv).
`python3 hardware/lot-01/tools/check_pinmap.py` checks it against `config.h` and the ESP32-S3 rules
(no GPIO 26–37, no strapping pins 45/46, wake pins must be RTC GPIOs 0–21, GPIO 19/20 stay USB).

| Signal | GPIO | Note |
|--------|------|------|
| COPY button | 0 | RTC GPIO, EXT0 wake, active low, 100 k pull-up (strapping pin: high at boot) |
| HAPTIC_EN | 1 | DRV2603 EN |
| I²C SDA / SCL | 2 / 3 | BME688 0x76, LIS2DUX12 0x18, BQ25120A 0x6A, RV-3028 0x52, PTX30W, HM01B0 SCCB 0x24 |
| LCD SCK / MOSI / SCS / DISP | 4 / 5 / 6 / 7 | SCS is active **high** |
| LCD EXTCOMIN (awake) | 8 | Diode-OR with the RV-3028 CLKOUT |
| CHG_INT | 9 | BQ25120A /INT, EXT1 wake (placed on the dock) |
| CAM_PWDN | 10 | Camera off by default |
| ACC_INT | 11 | LIS2DUX12 INT1, EXT1 tap wake (enabled by `LOT_TAP_WAKE` after FW-09) |
| CAM D0–D6 / D7 | 12–18 / 21 | HM01B0 8-bit DVP on the LCD_CAM peripheral |
| CAM PCLK / VSYNC / HREF / MCLK | 38 / 39 / 40 / 41 | MCLK from LEDC, 6–24 MHz |
| NFC_IRQ | 42 | PTX30W status |
| CHG_CD | 47 | BQ25120A /CD: HIGH while awake on battery (I²C on), LOW in sleep (charges on the dock, Hi-Z on battery). Held in deep sleep |
| U0TX / U0RX | 43 / 44 | Factory console test pads |
| USB D− / D+ | 19 / 20 | Test pads only (factory flash) |
| Spare | 48 | Reserved |

**Rev 0 → Rev A changes (found in Session 03):**

1. Rev 0 put the camera bus on "12–21", which includes **GPIO 19/20, the USB pins** used for factory flashing. Camera D7 moved to 21 and the control lines to 38–41.
2. The LIS2DUX12 tap wake (FW-09) had **no pin**. It takes GPIO 11, an RTC GPIO, so it can wake the chip from deep sleep.
3. The BQ25120A **/CD pin had no GPIO**. On battery the charger's I²C only works with /CD high, and with /CD high on the dock it stops charging, so it cannot be tied to a rail. It is now GPIO 47.
4. The VBAT_ADC divider is removed: the battery level comes from BQ25120A VBMON over I²C, which also removes the divider's ≈20 µA leak (FW-12 checks the register layout on the dev kit).

## 3. Power budget

| State | Current | Time per day | mAh per day |
|-------|---------|--------------|-------------|
| Deep sleep (S3 + RTC + LCD static + charger Iq) | ≈ 15 µA | 24 h | 0.36 |
| Wake: sense + Wi-Fi + TLS + pull (≈ 2.5 s @ 110 mA avg) | 110 mA | 96 × 2.5 s | 7.3 |
| Haptic + display refresh | 60 mA | 10 × 0.3 s | 0.05 |
| **Total at a 15-min poll** | | | **≈ 7.7 → about 6 days on 50 mAh** |
| At a 30-min poll | | | about 11 days |

Peak current is 300–350 mA during Wi-Fi TX calibration. See risk R1. Mitigations: 2 × 100 µF bulk capacitors, TX power capped at 13 dBm, a cell rated ≥ 3C pulse.

## 4. PCB stack and rules

- 4 layers, **0.60 mm finished**, 1 oz outer / 0.5 oz inner, ENIG.
- 40.0 × 40.0 mm outline with 2.0 mm corner radius (matches the shell's internal pocket minus 0.15 mm).
- Rectangular camera cut-out so the module sinks into the board (saves 0.6 mm of Z).
- Components on the **bottom side only**, except the LCD FPC connector and the button. The bottom side faces the battery zone (see 06 §3).
- Antenna keep-out: 4 × 8 mm corner with no copper on any layer, sitting under the glass window, ≥ 3 mm from steel.
- 10 test pads at 1.27 mm pitch: 3V3, GND, VBAT, EN, IO0, U0TX, U0RX, D−, D+, NFC_TEST.

## 5. PCBWay order spec (EVT, 10 boards)

| Field | Value |
|-------|-------|
| Service | PCB + **Turnkey PCBA** ([pcbway.com/pcb-assembly.html](https://www.pcbway.com/pcb-assembly.html)) |
| Layers / thickness | 4 / 0.6 mm |
| Min trace / space | 4 / 4 mil |
| Via | 0.2 mm drill, via-in-pad filled + capped (under the PICO LGA) |
| Surface | ENIG 2 µ″ |
| Solder mask | Matte black |
| Silkscreen | None on the top side |
| Assembly | Double-sided, X-ray on LGA56 and DSBGA |
| Panel | 2 × 5 panel with mouse-bites, 5 mm rails, fiducials |
| Files | Gerber RS-274X, drill, centroid (XY), BOM (MPN + LCSC #), assembly drawing |
| Extras | Separate FPC order: NFC loop, 0.12 mm polyimide, with stiffener |

## 6. Status

The Rev A pin map is fixed and checked (Session 03). The KiCad schematic and layout are **not drawn yet**; they are the next deliverable (EVT).
This document fixes the architecture and pin map so firmware and the site connector can proceed on the dev kit now.
