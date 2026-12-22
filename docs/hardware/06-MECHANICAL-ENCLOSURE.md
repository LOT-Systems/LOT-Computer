# 06 · Mechanical: two-part stainless body

**Rev M1, Session 07.** The body now exists as CAD: `hardware/lot-01/mech/enclosure.py` builds the solids, exports STEP
files and checks that every modelled part fits. If this page and the CAD disagree, the CAD is right.

![Exploded view](../../hardware/lot-01/mech/img/exploded.png)

## 1. Does it fit in 40 × 40 × 5 mm? **Yes, on nominal dimensions, with the changes in §2.**

15 parts are modelled with no overlaps ([fit report](../../hardware/lot-01/mech/fit-report.md)). Tolerances have not been
analysed yet, and these parts are not modelled: LCD and camera flex cables, NFC loop, battery wires, small passives.

## 2. What the CAD proved wrong in the earlier documents

| # | Documents said (S01–S06) | Problem | Now |
|---|--------------------------|---------|-----|
| M-1 | Copy key = C&K KMR2 switch, 1.9 mm high, on the PCB face | Only 1.55 mm between PCB and the outer face, and the 1.0 mm steel cap must fit there too | **Metal dome**, Ø5 mm, ≤ 0.30 mm high, on PCB pads. Needs an MPN and a new footprint (Q11) |
| M-2 | PCB outline 40.0 × 40.0 mm | The inside of the steel tub is 38.4 mm | PCB **38.1 × 38.1 mm**, R5.05 |
| M-3 | Glass 34 × 34 mm plus a Ø5.2 mm key bore | 34 mm of glass leaves 6 mm in total for the key and both rims | Glass **36.6 × 28.4 mm** at the top, a steel strip below it |
| M-4 | Camera beside the display, under the main glass | The module is 20.0 × 12.5 mm overall with its flex; the column beside the LCD is 4.8 mm wide | Camera **in the steel strip**, right of the key, behind its own Ø3.9 mm lens glass |
| M-5 | 4 screws hidden under the glass edge | The ledge under the glass is 0.45 mm of steel: no room for a screw head | **2 × M1.0 screws** in the strip (visible), plus a tongue along the top edge |
| M-6 | Antenna at least 3 mm from steel | Not possible in this body | **1.95 mm** to the nearest steel. Risk R3 raised to High |
| M-7 | LRA 0832, 3.2 mm high, in the 2.0 mm bottom zone | Too tall | Sits in a Ø8.4 mm PCB cut-out under the steel strip, 0.25 mm spare |
| M-8 | 0.3 mm gasket, IP54 target | No height for a gasket at the seam | No IP claim. Adhesive seal to be tried in DVT |

`mech/test_fit.py` keeps M-1, M-2 and M-3 as tests: the checker must reject the old dimensions.

## 3. The parts

| Part | Size | Finish | Features |
|------|------|--------|----------|
| **H1 back shell** (polished side) | 40 × 40 × 4.0 mm, R6 | **Mirror polish**, Ra ≤ 0.05 µm, no marks | 0.50 mm floor, 0.80 mm walls, 2 screw bosses (M1.0, Ø0.8 tap drill), groove for the H2 tongue, Ø0.8 mm side vent at the BME688 |
| **H2 front plate** (face side) | 40 × 40 × 1.0 mm + tongue | Fine bead-blast, satin silver | Glass pocket 0.55 mm deep with 0.6 mm ledge, Ø5.2 key bore, Ø4.0 / Ø2.4 lens seat, 2 counterbores |
| **H3 Copy key** | Ø5.0, flange Ø6.2 | Polished | Flush with the face; the flange stops it falling out |
| **GL1 glass** | 36.6 × 28.4 × 0.55 mm | Black mask on the back | Clear window over the LCD active area. The part is 0.05 mm smaller per side than its pocket |

Material: AISI 316L. Steel weighs 14.3 g; the modelled parts together are about 22 g (estimated densities).
Assembly: hook the H2 tongue into the H1 groove, close it like a lid, fit two screws.

## 4. Z stack-up at the display

| Layer (front → back) | mm |
|----------------------|----|
| Glass, flush in H2 | 0.55 |
| Gap: adhesive + NFC loop FPC (0.12) | 0.15 |
| LS013B7DH03 LCD | 0.75 |
| Foam + PSA | 0.10 |
| PCB, 4-layer | 0.60 |
| Bottom zone: 2.00 cell + 0.05 PSA + **0.30 spare** | 2.35 |
| H1 floor | 0.50 |
| **Total** | **5.00** |

The 0.30 mm above the cell must cover swelling **and** all tolerances. A 10 % swell of a 2.0 mm cell uses 0.20 mm of it.
There is no other spare height. If DVT needs more, thin the PCB to 0.4 mm before thinning the steel.

## 5. Why the face is glass and the back is steel

Steel blocks radio and wireless power. A fully steel body is a Faraday cage.
The glass window on the face lets through:

- 2.4 GHz Wi-Fi/BLE (chip antenna in the corner);
- 13.56 MHz NFC charging (loop around the display);
- light (camera and display).

This keeps the polished side **unbroken**, as items 17 and 18 of the brief require.

### Face layout

![Face](../../hardware/lot-01/mech/img/face.png)

The LCD lies on its side (30.3 mm across), so the firmware must rotate the picture by 90°. The steel strip below holds the
key in the centre and the camera on the right; the vibration motor is hidden behind the left of the strip.
The face layout is a visible design change and needs approval (Q11).

![Inside, seen from the back without H1](../../hardware/lot-01/mech/img/inside-back.png)

## 6. Assumptions to confirm before ordering metal

| Item | Assumed | Confirm with |
|------|---------|--------------|
| Camera head | 8 × 8 × 3.39 mm of the 20.0 × 12.5 mm module; the rest is flex | Himax mechanical drawing |
| LCD flex | Exit side and fold are not modelled | Sharp outline drawing |
| Dome | Ø5 mm, ≤ 0.30 mm high, ≈ 0.2 mm travel | Dome vendor datasheet |
| 0.45 mm steel ledge, 0.40 mm wall at the groove | Machinable in 316L | PCBWay DFM review |
| NFC loop over the LCD border | Works at 0.15 mm above the LCD | PTX30W EVK test (Q6) |

## 7. PCBWay CNC order (DVT, 10 sets)

| Field | Value |
|-------|-------|
| Service | [PCBWay CNC → Stainless steel 316/316L](https://www.pcbway.com/rapid-prototyping/cnc-machining/metal/stainless-steel/Stainless-steel-316-316L/) |
| Files | [`mech/step/`](../../hardware/lot-01/mech/step/): `LOT01-H1-back-shell.step`, `LOT01-H2-front-plate.step`, `LOT01-H3-copy-key.step`. A 2D drawing with tolerances is still to be made |
| Tolerances | ±0.02 on pockets and seats, ±0.05 general |
| Threads | M1.0 × 0.25 in the two H1 bosses |
| Finish H1 | Mirror polish, outside faces only. **Email 3dcnc@pcbway.com**: polish is not in the instant quote |
| Finish H2 | Bead-blast #220 glass bead, outside face |
| Quantity | 10 sets DVT, then 110 sets PVT |

**The files are good enough for a price quote and a DFM review now. Do not order metal until §6 is confirmed.**
A cheap first step is one aluminium or resin set from the same STEP files.

## 8. Working with the CAD

```bash
pip install cadquery==2.8.0
cd hardware/lot-01/mech
python3 enclosure.py           # writes step/*.step and fit-report.md, exit 1 if anything clashes
python3 test_fit.py            # proves the checker rejects dimensions that do not fit
xvfb-run -a python3 render.py  # PNG views in img/
```
