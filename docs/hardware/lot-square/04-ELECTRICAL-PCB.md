# LOT Square — Electrical Design & PCBWay PCB Spec

## 1. Block diagram
```
 RX coil ─▶ BQ51050B (RX + Li-ion charger, ILIM≈45 mA) ─▶ LiPo 60–90 mAh ─▶ TPS62840 3.0 V
                                       │                        │
                                   MAX17048 (I²C, SOC) ◀────────┘
 3.0 V rail ─┬─ ESP32-S3 ── SPI ── Sharp memory LCD (EXTCOMIN driven by RTC/LEDC)
             ├─ I²C bus A: BME688 · MAX17048 · DRV2605L
             ├─ SPI/I²C: BHI260AP (INT → RTC GPIO wake)
             ├─ Load switch ─▶ HM0360 camera (DVP 8-bit) + indicator LED (same rail)
             ├─ SW1 Copy button (RTC GPIO, ext0 wake)
             └─ DRV2605L ─▶ LRA
```

## 2. Power budget (target ≥ 7 days on 70 mAh)
| State | Current | Duty / day | mAh/day |
|---|---|---|---|
| Deep sleep (ESP32 RTC + BHI260AP low-power + buck Iq) | ~25 µA | ~24 h | 0.60 |
| Wi-Fi sync (wake, TLS resume, inbox, sleep) ~2.5 s @ 90 mA | 90 mA | 48 × 2.5 s | 3.00 |
| Notification (wake, LCD write, haptic 150 ms) | 40 mA | 12 × 0.5 s | 0.07 |
| BME688 reading (ULP mode, every 5 min) | — | — | 0.20 |
| Copy press (wake + Wi-Fi POST) | 90 mA | 5 × 3 s | 0.38 |
| Memory LCD static + VCOM toggle | ~10 µA | 24 h | 0.24 |
| **Total** | | | **≈ 4.5 mAh/day → ~15 days** (design margin ×2 → **≥ 7 days**) |

## 3. PCBWay main PCB order spec
| Field | Value |
|---|---|
| Layers | 4 (EVT); 6-layer HDI with laser vias if chip-down routing needs it |
| Thickness | 0.6 mm FR4 TG170 |
| Size | 37.0 × 20.0 mm main board + flex tail to the coil and display, or a 37 × 37 rigid board with a battery cut-out |
| Copper | 1 oz outer / 0.5 oz inner |
| Finish | ENIG |
| Min track / space | 0.1 / 0.1 mm |
| Via | 0.2 mm drill, filled and capped under the QFN |
| Impedance | 50 Ω single-ended RF trace (chip-down only) |
| Solder mask | Matte black |
| Assembly | Turnkey, both sides, 0201 passives allowed, X-ray on QFN/LGA |
| Panel | 2 × 5 with tooling rails and fiducials, V-score + tab-route |
| Test | Flying probe on EVT; bed-of-nails fixture for 100 units (see 08) |

## 4. Coil FPC (PCBWay flex)
2-layer polyimide, 0.11 mm, 1 oz Cu. Perimeter spiral of 8 to 10 turns. Target L ≈ 6–9 µH, tuned with Cs/Cd to the BQ51050B reference values. Build two coil variants on EVT and measure power transfer and temperature.

## 5. Design rules
- Keep ESP32 strapping pins (GPIO0/3/45/46) free of the button.
- Camera rail switch controls the indicator LED in hardware. **The camera cannot run without the LED on.**
- Test pads: UART0, EN, IO0, VBAT, 3V0, GND, USB D+/D− (native USB for flashing in the factory). They are reached by pogo pins through the open back before part A is bonded.
- ESD: TVS on the button and the test pads. The steel housing connects to GND through a 1 MΩ‖100 pF network.
