# LOT Pager · SQUARE-01 — Mechanical Design (2-part stainless body)

**Doc:** HW-03 · **Rev:** 0.1 · **Date:** 2026-12-07

## 1. Form

A flat silver square. **40.0 × 40.0 mm**, corner radius **R4.0**, edge break **0.3 mm**.
Thickness **6.0 mm (Rev A / EVT)** → **5.0 mm (Rev B / DVT target)**. See `01-PLAN.md §5` for why.

```
        SIDE B (front)                          SIDE A (back)
  ┌────────────────────────────┐          ┌────────────────────────────┐
  │ ┌────────────────────────┐ │          │                            │
  │ │                        │ │          │                            │
  │ │   1.28" memory LCD     │ │          │     316L  No.8 mirror      │
  │ │   active 23 × 23 mm    │ │          │     (nothing else)         │
  │ │                        │ │          │                            │
  │ └────────────────────────┘ │          │                    ·vent   │
  │   ◉ cam Ø3        ● COPY   │          │                            │
  └────────────────────────────┘          └────────────────────────────┘
        40 × 40 mm, R4                           40 × 40 mm, R4
```

## 2. Parts

### Part A — Back shell ("the mirror")
- Material **316L stainless**, CNC from bar.
- Cup: outside 40 × 40, inside pocket 39.0 × 39.0, **wall 0.5 mm**, **floor 0.5 mm** (Rev B 0.4).
- Outside floor: **No. 8 mirror polish**, Ra ≤ 0.05 µm, no tool marks, no logo (an optional
  laser-etched *LOT* micro-mark at 0.8 mm cap height on the inside floor only).
- Side walls: polished to match, or satin — decide on EVT samples.
- Inside: 4 snap-tab windows 3.0 × 0.3 mm, 1 vent hole **Ø0.6 mm** (laser) at a corner, ePTFE membrane
  on the inside.
- Battery bay: flat floor, 0.2 mm PORON pad.

### Part B — Front bezel ("the face")
- 316L, CNC, **0.8 mm** plate with a 0.25 mm step that nests 0.6 mm into Part A.
- Window **31.0 × 33.0 mm** for the cover glass (glass sits flush, 0.05 mm proud max).
- Holes: camera **Ø3.0 mm** (glass covers it — the glass window extends over the camera, with a clear
  ink-free circle), button **Ø4.5 mm** through bezel (steel button cap rides in it).
- **RF + Qi slit:** a **0.2 mm cut** from the window to the outer edge, filled with black epoxy. This breaks
  the closed steel loop around the Qi coil (an unbroken ring acts as a shorted turn: it heats and
  steals power) and helps the Wi-Fi antenna. It doubles as a design line on the face.
- Finish: bead-blast satin, or brushed — the contrast with the mirror back is intended.

### Part C — Button cap
- 316L, Ø4.3 × 0.8 mm with a 0.3 mm retaining flange, sits on a Ø4 mm metal dome. Travel 0.3 mm,
  force ~1.6 N. Top face polished.

## 3. Assembly order

1. Glass → bezel (die-cut tesa 61395, 0.15 mm), press 10 s @ 30 N, cure 24 h.
2. LCD bonded to glass (OCA or perimeter tape), Qi coil + ferrite onto LCD back.
3. PCBA placed, LCD + camera FPCs latched, button cap + dome retainer.
4. Battery onto shell floor foam, battery leads soldered to PCB pads (or 2-pin 0.8 mm board-to-board).
5. Shell ↔ bezel: die-cut 9471LE ring + 4 snap tabs. Rework: 80 °C hot plate 60 s, pry at tab slot.

## 4. Tolerances and checks

| Feature | Tolerance |
|---|---|
| Outer 40.0 × 40.0 | ± 0.05 |
| Thickness (assembled) | + 0.10 / − 0.00 |
| Wall / floor | ± 0.03 |
| Flatness of mirror face | ≤ 0.03 mm |
| Glass flushness | 0 to + 0.05 |
| Bezel-to-shell gap | ≤ 0.05, even all round |

## 5. Ingress, sensor and thermal notes

- Target **IP54** (splash, desk dust) for v1. Water-resistance beyond that needs a gasket we have no room for.
- **BME688 needs outside air.** It sits at the corner directly above the vent; a 0.6 mm hole + ePTFE
  membrane lets air in without water. Expect a 1–3 min lag. Self-heating from the ESP32 is offset in
  firmware (`sensors.cpp`, −0.8 °C starting value; calibrate at EVT against a reference).
- Metal body = heat spreader. Qi charging warms the face by ~4–6 °C; BQ51050B thermal foldback set
  via TS pin at 45 °C.

## 6. CAD deliverables (next session)

STEP for Part A, B, C; 2D drawing PDFs with finish callouts; exploded view. File names:
`cad/SQ01-A-shell.step`, `cad/SQ01-B-bezel.step`, `cad/SQ01-C-button.step`.
