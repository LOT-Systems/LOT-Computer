# LOT-01 · 04 · Electrical, PCB & PCBWay

## 1. Block diagram
```
 Qi coil ─► BQ51050B (Qi RX + Li-ion charger) ─► VBAT ── MAX17048 (fuel gauge, I²C)
                                                 │
                                                 ├─► TPS63900 3.3 V ─► ESP32-S3R8 ── QSPI flash 16 MB
                                                 │                       │  ├─ SPI ── Sharp memory LCD (EXTCOMIN from LP timer)
                                                 │                       │  ├─ DVP 8-bit ── camera (power-gated FET)
                                                 │                       │  ├─ I²C-A ── BME688 · OPT3004 · MAX17048 · DRV2605L
                                                 │                       │  ├─ SPI/I²C ── BHI260AP (INT → RTC GPIO wake)
                                                 │                       │  ├─ GPIO (RTC) ── Copy button (EXT0 wake)
                                                 │                       │  └─ RF ── π-match ── chip antenna
                                                 └─► load switch → camera / haptic rails
```

## 2. Power budget (80 mAh cell)

| State | Current | Duty | mAh/day |
|---|---|---|---|
| Deep sleep (ESP32-S3 RTC + LCD static + sensors idle) | ~20 µA | 100% | 0.48 |
| Wi-Fi poll (connect + TLS resume + GET), ~2.5 s @ ~110 mA avg | — | every 10 min (144/day) | 11.0 |
| Notification display + haptic | ~30 mA × 0.3 s | 10/day | 0.03 |
| Copy press (POST + optional camera 1 s @ 180 mA) | — | 10/day | 0.8 |
| Weather sample (BME688 ULP) | — | continuous ULP | 0.2 |
| **Total** | | | **≈ 12.5 → ~6 days** |

Adaptive poll stretches this: 5 min while active, 30 min overnight / face-down, and a push "wake hint" when a phone relay is present. Target: **≥ 5 days** per charge.

## 3. PCB spec
- 36 × 36 mm, R3 corners, **6-layer HDI 0.6 mm**, 1+N+1 laser microvias, ENIG, min trace/space 3/3 mil, 50 Ω CPWG to the antenna.
- Cut-outs: the camera window (7×7 mm) and the LRA pocket.
- Stack: L1 RF/parts · L2 GND · L3 signals · L4 power · L5 GND · L6 battery pads/test points.
- Keep-outs: antenna area ≥ 3 mm clear of copper on all layers and ≥ 3 mm from the steel frame. Nothing on the Qi coil side but a solid ground (with a ferrite sheet in between).
- Test: 5 pogo pads (VBAT, GND, EN, IO0, TX/RX) + USB D+/D- for the ESP32-S3 USB-Serial-JTAG.

## 4. Sensor placement
- **BME688** on the board edge, close to the vent, thermally slotted from the ESP32 and the charger (2 mm routed slot). Firmware applies a self-heating and charge-state compensation.
- **OPT3004** under the ink IR-window in the chin.
- **BHI260AP** near the centroid. Enable its built-in gesture/activity models: pick-up, flip-to-face-down (= do-not-disturb), wrist tilt.

## 5. PCBWay order (how to)
1. Export Gerbers (RS-274X), drill, IPC-356 netlist, BOM (CSV: designator, MPN, qty, package) and centroid/pick-and-place.
2. https://www.pcbway.com/orderonline.aspx → *HDI PCB* → 6L, 0.6 mm, ENIG, laser via, impedance control.
3. *PCB Assembly* → **Turnkey** (PCBWay sources parts). Mark the LCD, camera, battery and coil as **consigned** (ship them to PCBWay, or assemble in-house).
4. Ask for: X-ray on the QFN/BGA, an AOI report, and **flash + functional test** using our test firmware (see 09 §3).
5. Quantities: EVT 10 → DVT 25 → Production 110 (10% spare).
6. CNC for P1/P2: https://www.pcbway.com/rapid-prototyping/CNC-machining/ → 316L, upload STEP + drawing, finish "mirror polish (face A)". Ask for a sample-first approval.
