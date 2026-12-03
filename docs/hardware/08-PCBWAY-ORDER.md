# 08 — PCBWay Ordering Plan (100-Unit Run)

Document LOT-HW-08 · v0.1 · 2026-12-03

PCBWay (https://www.pcbway.com) does PCB fab, turnkey PCBA, CNC machining (incl. stainless
316L), polishing and laser engraving. That makes it a single vendor for everything except
the cover glass and the LiPo cell.

## Order sequence

| Step | Order | Qty | Files to upload | Lead time (est.) |
|------|-------|----:|-----------------|------------------|
| 1 | EVT PCB + PCBA (turnkey) | 5 (+5 bare) | Gerber X2, drill, centroid (CPL), `bom-pcbway.csv`, assembly PDF | 2–3 wk |
| 2 | CNC first article, Part A + Part B, 316L | 5 sets | STEP + 2D PDF with tolerances and finish callouts | 2 wk |
| 3 | DVT PCBA (rev B) | 10 | same | 2–3 wk |
| 4 | Charger puck PCBA + top | 10 | separate project | 2 wk |
| 5 | **Production PCBA** | 105 (5% spare) | rev C, programming fixture request | 3 wk |
| 6 | **Production CNC + #8 polish + engrave** | 105 sets | serial list CSV for engraving | 3–4 wk |
| 7 | Box-build (optional at PCBWay, or in-house) | 100 | assembly SOP (to be written) | 1–2 wk |

## PCBWay order fields (PCB)

- Layers 4 · Thickness **0.6 mm** · Material FR-4 TG170 · Min track/space 4/4 mil · Min hole 0.2 mm
- Surface **ENIG** · Solder mask matte black · Silkscreen white (minimal) · Impedance control: no (module has its own antenna)
- Panel: 2×2, V-cut + 5 mm rails, 3 fiducials, tooling holes
- PCBA: double-sided, turnkey parts, **X-ray for the module/LGA**, functional test: "flash + boot log check" (we supply a script)

## Checklist before each upload

- [ ] DRC clean in KiCad, with antenna keep-out verified
- [ ] BOM MPNs all in stock (PCBWay quote screen)
- [ ] Centroid rotation checked on the PCBWay viewer
- [ ] DNP parts marked (LCD, camera, coil and dome are hand-fit)
- [ ] Order notes say "Do not conformal-coat U2 (BME688)"
