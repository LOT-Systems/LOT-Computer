# 03 — LOT Tile: Mechanical Design (Two-Part Stainless Body)

Document LOT-HW-03 · v0.1 · 2026-12-03

## 1. Envelope

- **40.0 × 40.0 × 5.0 mm** target (EVT allowance 6.0 mm, see D-2), corner radius R3.0, edge chamfer 0.2 mm.
- Material: **AISI 316L stainless steel** (corrosion and skin contact, standard for wearables).
- Target mass: about 22–26 g. Back shell about 9 g, frame about 4 g, glass about 1.6 g, electronics and cell about 8 g.

## 2. Two parts

```
 SIDE SECTION (not to scale)
            glass 0.40 ─┐  camera  button
 ┌──────────────────────┴───◎──────●───┐  ◄ Part B: front frame (316L, bead-blast or brushed)
 │  LCD 0.75 │ Rx coil 0.35 (ferrite ↓) │      holds glass in a 0.3 mm ledge, OCA-bonded
 │──────────── PCB 0.60 ────────────────│
 │ ESP32-S3-MINI 2.40 │  LiPo 2.0–2.4   │  ◄ components and cell side by side
 └──────────────────────────────────────┘  ◄ Part A: back shell / cup (316L, mirror #8)
                                              floor 0.50, walls 0.80
```

| Part | Description | Process | Finish |
|------|-------------|---------|--------|
| **A — Back shell (cup)** | Floor + 4 walls, monolithic. 4 internal M1.0 bosses. Laser engraving on the outside (D-5) | CNC 5-axis from 316L bar | **Mirror #8 polish** (req 17), optional clear PVD anti-fingerprint |
| **B — Front frame** | 0.8 mm ring with a 0.3 mm glass ledge. Screws enter from the inside of the frame and are hidden under the glass mask | CNC | Bead-blasted satin (contrast) or matching mirror (S-2 choice) |
| Glass | 0.4 mm aluminosilicate, AR coat, black ink mask with windows for LCD, camera and the BME688 vent | Glass vendor | — |
| Seal | 0.3 mm silicone gasket between A and B | Die-cut | Splash resistant (aim IP54) |

## 3. Stack-up budget (target 5.0 mm)

| Layer | mm | Notes |
|-------|---:|-------|
| Cover glass | 0.40 | Flush with the frame top |
| OCA adhesive | 0.05 | |
| Sharp LS013B7DH03 | 0.75 | **Verify against datasheet** |
| Rx coil + ferrite | 0.35 | Field passes through the LCD glass, then the cover glass |
| PCB 4-layer | 0.60 | |
| Component layer (module 2.40 / LiPo 2.0–2.4) | 2.40 | Tallest part sets the height |
| Back shell floor | 0.50 | Above 0.4 mm risks waviness when polishing |
| Clearance | −0.05 | **Over budget by 0.05 mm.** Closes with 0.35 mm glass, or a bare-chip ESP32-S3 at DVT (component layer down to ~1.6 mm) |
| **Total** | **5.00–5.05** | EVT builds at 6.0 to de-risk |

## 4. Front face layout (40 × 40)

```
 ┌────────────────────────────────────┐
 │  ┌──────────────────────────────┐  │
 │  │                              │  │
 │  │   Memory LCD 23 × 23 active  │  │
 │  │       "Coffee time."         │  │
 │  │                              │  │
 │  └──────────────────────────────┘  │
 │   ◎ cam  ·led    ░vent       ● COPY│ ◄ 7 mm strip = RF/antenna window
 └────────────────────────────────────┘
```

- The **antenna window** is the strip under the glass, below the LCD. Keep metal 3 mm clear of the module antenna. Part B's inner edge is relieved here.
- **Copy button.** A metal dome under a 4 mm flexible zone of the glass mask (glass flexes about 0.05 mm, which is enough for a dome). Alternative: a separate 316L key cap through the frame. S-2 should feel both at P3.

## 5. Why wireless charging goes on the front (req 19)

Stainless steel is conductive and partly magnetic. A Qi field through the polished back heats
the shell and transfers almost no power. The coil therefore sits under the glass, and the
user lays the Tile **face-down** on the puck. The puck's top surface is soft (microfibre or
silicone) to protect the glass. As a fallback, 2 gold pogo pads on the edge of Part A, insulated
with PEEK inserts, can charge and flash firmware at the factory.

## 6. CNC notes for PCBWay

- Supply STEP files for A and B, plus 2D PDF drawings with tolerances: general ±0.05, glass ledge ±0.02, flatness 0.03.
- Polishing: specify "#8 mirror, no orange-peel, no visible tool marks at 30 cm".
- Ask for **first-article ×5 sets** (P3) before releasing 100.
- Engrave **after** polish (fibre laser, black-anneal mark).

**Next session:** model A and B in a parametric CAD script (CadQuery, committed as code) and export STEP.
