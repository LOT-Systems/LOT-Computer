# LOT Square — Mechanical & Enclosure

## 1. Envelope
- 40.0 × 40.0 mm square, corner radius R4.0, edge chamfer 0.3 mm.
- Height: 5.0 mm target, 5.5 mm EVT (see 01 §D2).
- Mass target: ≤ 28 g. Steel is ~70 % of that.

## 2. Two-part 316L body
| Part | Description | Process | Finish |
|---|---|---|---|
| **A — Back cup** | Back plate (0.5 mm) plus four walls (0.8 mm), one monolithic piece | CNC from 316L bar, PCBWay | Back: **#8 mirror polish** with no holes or marks. Walls: fine brushed. Laser serial and "LOT" on the inside wall |
| **B — Front bezel** | 0.5 mm steel frame carrying the cover glass | CNC 316L | Bead-blast satin or polished (decision) |

- **Why 316L:** it is non-magnetic (little effect on the coil field at the edges), corrosion-resistant against skin and sweat, and polishes to a true mirror.
- **Joining:** B is bonded into A with a die-cut tesa 61395 ring (IP54) and has a 0.1 mm interference lip. For EVT it is reworkable with heat, using a heat-release adhesive. No fasteners show on either face.
- **Side wall features:** one Ø0.6 mm vent hole with an internal Gore ePTFE patch (for BME688 pressure and humidity). No USB port.

## 3. Front face layout (under glass, 40 × 40)
```
┌────────────────────────────────────────┐
│░░░░░░░░░ silver mirror-ink border ░░░░░│  ← RX coil + antenna live under this border
│░┌──────────────────────────┐ ┌──────┐░│
│░│                          │ │ (●)  │░│  camera aperture Ø2.0 + indicator LED
│░│   memory LCD 128×128     │ │      │░│
│░│   "Coffee time."         │ │      │░│
│░│                          │ │ [■]  │░│  Copy button, 316L cap 3.5×3.5 through glass cutout
│░└──────────────────────────┘ └──────┘░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
└────────────────────────────────────────┘
```
- Inner window ≈ 29 × 29 mm: display ≈ 22 × 24 mm on the left, an 6 mm column on the right for the camera (top) and the button (bottom).
- Perimeter coil: outer 37 × 37 mm, inner 29 × 29 mm, about 8–10 turns on 2-layer FPC with a 0.1 mm ferrite sheet behind it.
- Antenna (DVT chip-down): top-right of the border, ≥ 3 mm from the steel walls and on the opposite side from the coil feed.

## 4. Internal zones (top view, side by side to save height)
```
┌───────────────────── 38.4 internal ─────────────────────┐
│ PCB zone (≈ 20 × 37)       │ Battery zone (≈ 17 × 35)    │
│ MCU, PMIC, sensors, haptic │ LiPo 1.6–2.0 mm             │
│ camera FPC, button         │ LRA sits in a corner pocket │
└──────────────────────────────────────────────────────────┘
```

## 5. Charger dock
- Ø 60 × 8 mm puck in 316L (matching the device) or anodised aluminium. USB-C 5 V input.
- **The device sits face-down** on a soft 0.3 mm TPU/micro-suede top so the glass does not scratch.
- Alignment: 4 N52 magnets in the dock attract 4 small 430 ferritic steel discs bonded inside part B. 316L is non-magnetic, so the device needs those ferritic targets.
- Charging indication: the device shows "Charging 64 %." when it is picked up (BHI260AP flip detection).

## 6. Durability targets (DVT)
Drop 1.0 m × 18 faces onto wood · IP54 · scratch-free mirror after 100 h of pocket test (with a sleeve) · charging surface ≤ 40 °C.
