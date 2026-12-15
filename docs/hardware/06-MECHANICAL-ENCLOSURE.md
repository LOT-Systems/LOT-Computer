# 06 · Mechanical: two-part stainless body

## 1. Outline

- **40.0 × 40.0 × 5.0 mm**, corner radius R6, edge chamfer 0.3 mm. A flat silver square.
- Material: **AISI 316L** for both parts. It is non-magnetic and corrosion-resistant, and it is the "surgical" grade.
- Estimated mass: about 25 g (steel about 16.5 g, glass + LCD + PCB + cell about 8 g).

## 2. The two parts

| Part | Side | Finish | Features |
|------|------|--------|----------|
| **H1 back shell** ("tub") | Polished side | **Mirror polish**, Ra ≤ 0.05 µm, no marks | 0.50 mm floor; 0.80 mm walls; 4 internal M1.0 bosses; Ø0.8 mm vent hole in the side wall over the BME688 (behind an ePTFE membrane) |
| **H2 front plate** | Face side | Fine bead-blast (or vertical brush), satin silver | 34 × 34 mm window pocket for the 0.55 mm glass (0.10 mm adhesive ledge); Ø5.2 mm bore for the polished button cap |

Joining: 4 × M1.0 316 Torx screws from the face side, hidden under the glass edge.
Alternative for DVT: a laser seam weld, which gives a sealed body but makes the device non-serviceable.
Sealing: a 0.3 mm die-cut gasket between H1 and H2 gives an IP54 target. The vent membrane keeps the weather sensor honest.

## 3. Z stack-up: is 5.0 mm feasible? **Yes, with 0.20 mm margin.**

| Layer (front → back) | mm |
|----------------------|----|
| Cover glass (flush in H2) | 0.55 |
| OCA / air gap | 0.10 |
| Sharp LS013B7DH03 memory LCD | 0.75 |
| Foam + PSA | 0.10 |
| PCB, 4-layer | 0.60 |
| Bottom-side parts **or** battery (side by side, not stacked) | 2.00 |
| H1 floor | 0.50 |
| Assembly tolerance | 0.20 |
| **Total** | **4.80** |

- The camera module (≈ 3.39 mm) sits in a PCB cut-out beside the display. Internal height there is 5.0 − 0.55 − 0.50 = 3.95 mm, so it fits.
- The tallest bottom-side part (KMR2 button, 1.9 mm) and the 2.0 mm cell sit side by side in the 2.0 mm zone. The PICO-1 SiP (about 1 mm) shares this zone.
- **If ESP32-S3-MINI-1** (2.4 mm, pre-certified) replaces PICO-1 (risk R2), the zone grows to 2.4 mm and the total becomes 5.20 mm. In that case the floor thins to 0.40 mm, or the body goes to 5.2 mm.

## 4. Face layout (top view)

```
 ┌──────────────────────────────────────┐
 │  ┌────────────────────────────┐  ◉   │  ◉ camera aperture Ø2.0 (in glass mask)
 │  │                            │      │
 │  │   128 × 128 memory LCD     │      │
 │  │   (23 × 23 mm active)      │      │  ⌁ antenna corner (no steel above,
 │  │                            │      │    no copper in PCB below)
 │  └────────────────────────────┘  ⌁   │
 │               ( COPY )               │  button Ø5, polished cap, 0.25 mm travel
 └──────────────────────────────────────┘
    NFC charging loop runs around the window edge, under the glass
```

## 5. Why the face is glass and the back is steel

Steel blocks radio and wireless power. A fully steel body is a Faraday cage.
The glass window on the face lets through:

- 2.4 GHz Wi-Fi/BLE (chip antenna in the corner);
- 13.56 MHz NFC charging (loop around the display);
- light (camera and display).

This keeps the polished side **unbroken**, as items 17 and 18 of the brief require.

## 6. PCBWay CNC order (DVT, 10 sets)

| Field | Value |
|-------|-------|
| Service | [PCBWay CNC → Stainless steel 316/316L](https://www.pcbway.com/rapid-prototyping/cnc-machining/metal/stainless-steel/Stainless-steel-316-316L/) |
| Files | STEP AP214 for H1, H2, H3 + 2D PDF drawing with tolerances (±0.02 on pockets, ±0.05 general) |
| Threads | M1.0×0.25 in H1 bosses (or use self-tapping inserts) |
| Finish H1 | Mirror polish, outside faces only. **Email 3dcnc@pcbway.com**: polish is not in the instant quote |
| Finish H2 | Bead-blast #220 glass bead, outside face |
| Qty | 10 sets DVT, then 110 sets PVT |
| Lead time | 3–5 business days machining + polish quote |

CAD status: the outline, the stack-up and the interfaces are fixed in this document. STEP files are a Session 02/03 deliverable.
