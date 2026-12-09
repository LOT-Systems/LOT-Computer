<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Roadmap and Analysis

**Doc:** LOT-HW-03-ROADMAP · **Rev:** A (2026-12-09)

## 1. Timeline (from 2026-12-09, about 22 weeks to 100 units)

| Wk | Phase | Hardware | Firmware / software | Gate |
|---|---|---|---|---|
| 0 | **S0 Plan** (this session) | Plan, BOM, stack-up | API spec, FW architecture, bridge simulator | — |
| 1–3 | **S1 Dev-kit proto** | Off-the-shelf boards: ESP32-S3 DevKit + Sharp LCD breakout + BME688 breakout + HM0360 eval | FW v0.1: inbox pull, render, COPY → Log | Demo: "Coffee time." on a real LCD, copied into the Log tab |
| 2–4 | Server | — | `devices`, `device_inbox`, routes, pair UI, notification job | API live on staging |
| 3–6 | **S2 Design** | KiCad schematic + layout, CAD for A/B/C | FW v0.2: capsule, sensors, camera | D-1 charging face confirmed |
| 6–9 | **EVT** (PCBWay, 10 pcs) | Bring-up, RF tuning in the housing, Qi through glass | FW v0.3: power tuning, OTA | **D-2 thickness** |
| 9–13 | **DVT** (20 pcs) | Pre-scan, drop, IP54, polish golden sample | FW v0.9: secure boot, factory mode | **D-3 certification** |
| 13–19 | Certification | FCC 15C / ISED test lab | — | Grant |
| 17–21 | **PVT** (100 pcs) | PCBWay pilot run, end-of-line test | FW v1.0 | ≥ 95 % yield |
| 22 | **Ship** | Fulfilment to the R&D tier / Usership | Release notes, PDF manuals | — |

## 2. Critical path

`Certification lab slot` → `DVT freeze` → `EVT RF result` → `PCB layout` → `Gate D-1`. Book the lab around week 8. A slot usually takes 4–6 weeks to get.

## 3. Risk register

| ID | Risk | L | I | Mitigation |
|---|---|---|---|---|
| R1 | Wi-Fi range loss in the steel shell | M | H | Antenna under the glass, RF slot in A, tune in EVT. Fallback: BLE relay through the phone |
| R2 | Qi coupling through 0.55 mm glass + 0.74 mm LCD is too weak | M | M | Coil-to-pad gap is ≈ 1.4 mm, inside the Qi BPP range (≤ 5 mm). Fallback: pogo puck (D-1c) |
| R3 | A 5.0 mm cell is not available at MOQ 100 | M | M | Build T (6 mm) with a stock cell |
| R4 | Mirror finish yield | M | M | Golden sample, protective film, 10 % spares |
| R5 | Weld read-through on the mirror | L | H | Adhesive bond plus tamper seal |
| R6 | Certification cost or time | H | M | Book early; R&D-tier evaluation route under legal review |
| R7 | Notification fatigue (product risk) | M | H | ≤ 1 autonomous message/hour, quiet hours, a "less" control. Measure the COPY rate as the relevance signal |
| R8 | Sharp LCD allocation | L | H | Buy 120 pcs once EVT passes |

## 4. Analysis: why this architecture

* **Memory LCD instead of OLED or e-paper.** It holds the image at about µW, refreshes in under 50 ms (e-paper needs about 1 s and flashes), reads well in daylight and looks silver-grey, which suits the steel. It is monochrome, which matches LOT's no-decorative-colour rule.
* **ESP32-S3 instead of nRF5340 + nRF7002.** One chip, a camera interface, PSRAM for JPEG, and mature tooling. The nRF pair would save about 30 % on radio energy but costs about USD 9 more, adds a second chip and still has no DVP camera port. Revisit for v2.
* **Pull model with CBOR capsules.** No dependence on APNs or FCM, no persistent socket on battery, and about 3× fewer bytes on air than compact JSON (67 B against 201 B, measured).
* **The COPY key as the only input.** One verb, mirrored by the Log. It is also the product's main metric: a COPY means the autonomous message was worth keeping, and that signal goes back into the AI engine as relevance feedback.

## 5. Next session plan (S1)

1. Implement the server draft routes behind a feature flag, with migrations.
2. Write the dev-kit firmware build and test it against staging.
3. Request PCBWay quotes for the CNC parts (STEP drafts) and EVT PCBA.
4. Confirm live distributor prices and lead times. Update `02-BOM.md` to Rev B.
