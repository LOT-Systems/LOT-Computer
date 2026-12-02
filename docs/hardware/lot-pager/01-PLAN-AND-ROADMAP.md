# 01 · Plan & Roadmap: LOT Pager (SQUARE-01)

## 1. Requirements trace (brief → design answer)

| # | Brief item | Design answer | Doc |
|---|---|---|---|
| 1 | PCBWay | PCB + PCBA + CNC enclosure + mirror polish, all from PCBWay | 04, 03 |
| 2 | Pager-like notification from AI site | Server pre-schedules AI notifications; device shows them at `display_at` | 06 |
| 3 | 2-part stainless body | Front frame + back cap, 316L, screwless snap and adhesive seal | 03 |
| 4 | Flat square 40 × 40 × 5 mm | Z-stack closes at 4.25–4.6 mm inside a 5.0 mm envelope (§03.3) | 03 |
| 5 | Camera | OmniVision OVM7692 CameraCubeChip (VGA, ~2.5 mm Z) under the front glass | 04 |
| 6 | LOT API connector | `/api/device/v1/*`: pairing, sync, ack, log, telemetry, capture, OTA | 06 |
| 7 | PDF manuals | Every document is built to `pdf/` | build-pdfs.mjs |
| 8 | Compress info per session | Wire: CBOR + short keys, ≤ 512 B per sync. Docs: each session report opens with a ≤ 10-line compressed summary | 06, SR |
| 9 | Firmware documents | 05-FIRMWARE.md + `firmware/` skeleton | 05 |
| 10 | Software to connect with firmware | Server module draft, device simulator, mock API, Web-BLE provisioning | 07 |
| 11 | Separate documents | One file per topic (this folder) | 00 |
| 12 | Charger | LOT Dock: USB-C wireless puck with magnetic alignment | 08 |
| 13 | 100-unit run | PVT build of 100 (+10 % spares); costing in 02 | 02 |
| 14 | Weather sensor | Bosch BME688 (temperature, humidity, pressure, gas/IAQ) | 04 |
| 15 | AI-grade off-the-shelf sensors | BME688 (Bosch AI-Studio gas classes) and BMI270 (on-chip gesture/tap AI) | 04 |
| 16 | Button = "Copy" → Log tab | Short press → `POST /log` → Log event `device_copy` | 05, 06 |
| 17 | One side polished stainless | Back cap, 316L, #8 mirror polish | 03 |
| 18 | Other side: camera, screen, button | Front: glass window (screen + camera) + stainless button | 03 |
| 19 | Wireless charger | Qi-compatible 2.5 W receiver; charges through the front glass | 08 |

## 2. The three hard truths (read before approving)

1. **Steel blocks wireless.** A stainless shell stops Qi power and Wi-Fi/BLE. The design solves this by
   putting the **Qi coil and the antenna behind the front glass**. The device charges **face-down**,
   with the polished back up. The antenna radiates through the glass and the frame seam. Any metal-on-front
   design changes break charging and radio.
2. **5.0 mm is achievable, but only just.** The budget closes with a 0.6 mm back, a 0.5 mm glass front,
   an ~2.0 mm thin cell (~85 mAh) and a camera of ≤ 2.5 mm Z. A taller camera means a 0.5 mm lens boss
   or a 5.5 mm body (decision D-2).
3. **Bare-chip radio needs full FCC/CE certification** (estimate USD 15–30 k). A pre-certified module
   (ESP32-S3-MINI-1, 2.4 mm tall) saves most of that, but forces a re-layout and a ~95 % chance of
   going to 5.5 mm (decision D-3).

## 3. Phases & schedule (week 0 = approval of D-1…D-6)

| Phase | Weeks | Output | Exit gate |
|---|---|---|---|
| P0 Spec | 0–1 | This document set, decisions signed | D-1…D-6 answered |
| P1 Dev-kit (EVT0) | 1–3 | Breadboard pager from off-the-shelf boards (02 §A) running real firmware against the **mock** API | "Coffee time!" end-to-end; Copy appears in mock Log |
| P2 Server connector **(API ✅ HW-02; UI + scheduler ⏳)** | 2–5 | `/api/device/v1` live on staging lot-systems.com; Devices page in Settings; AI notification scheduler | Dev kit paired to a real account; Copy appears in the real Log tab |
| P3 EVT1 hardware | 4–10 | PCB rev A ×10 (PCBWay PCBA) + CNC shells ×5 sets (raw and polished) | Boots in shell; RF RSSI ≥ −75 dBm @ 10 m; Qi charges through glass < 41 °C skin |
| P4 DVT | 10–15 | Rev B ×20, drop/sweat/thermal tests, FCC/CE pre-scan, battery UN38.3 | Pre-scan pass; 7-day battery life |
| P5 Certification + PVT | 15–23 | FCC ID / CE RED, 110 units built, flashed, paired-ready | Yield ≥ 95 %; firmware 1.0 signed |
| P6 Ship | 23–24 | Packaging, printed manual (PDF), Dock, onboarding page | 100 units delivered |

Critical path: **camera sourcing (OVM7692 MOQ) → enclosure CNC iteration → certification**.

## 4. Budget (100-unit run, USD, estimates as of Dec 2026, verify with quotes)

| Line | Low | High |
|---|---|---|
| Dev kit (P1) | 150 | 250 |
| EVT1 + DVT prototypes (PCBA 30 pcs, CNC 15 sets, glass, cells) | 4,500 | 8,000 |
| Certification (FCC 15C + CE RED + UN38.3), bare-chip path | 15,000 | 30,000 |
| Production BOM × 110 (02 §C, incl. Dock) | 13,500 | 19,500 |
| Packaging + printed manuals × 110 | 900 | 1,800 |
| Shipping, duties, 10 % contingency | 3,500 | 6,000 |
| **Total program** | **~37,500** | **~65,500** |
| **Landed cost per unit (BOM + build only)** | **~125** | **~180** |

## 5. Decisions needed from Vadik

| ID | Decision | Recommendation |
|---|---|---|
| D-1 | Product name (working: "LOT Pager") | Keep the codename until EVT1 |
| D-2 | Camera Z: strict 5.0 mm with OVM7692, or 5.5 mm with HM0360 | **Strict 5.0 mm + OVM7692**, with HM0360 as fallback |
| D-3 | Radio: bare ESP32-S3 (thin, full cert) or certified module (thicker, cheap cert) | **Bare chip.** 5 mm is the product |
| D-4 | Polish: #8 mirror back only, front bead-blasted (fingerprint control)? | Yes |
| D-5 | Is the camera always allowed, or behind a privacy setting with a hardware tally LED? | **Tally LED always on during capture (not optional)** |
| D-6 | Units sold to the public, or a closed COSMO® CIA program? (changes FCC route) | Ask a test lab; plan for full cert |

## 6. Risk register

| Risk | P | Impact | Mitigation |
|---|---|---|---|
| Qi heats the steel rim (eddy currents) | M | Burn/FOD shutdown | Coil inside non-metal zone ≥ 2 mm from steel; custom Dock tuned for the 40 mm coil; thermal test in EVT1 |
| RF detuned by steel shell | H | Short range | Antenna under glass, seam slot, tuning network (pi-match) on PCB, VNA tune at EVT1 |
| OVM7692 MOQ/EOL | M | Camera slip | Qualify HM0360 in parallel; keep a DVP-compatible footprint |
| Thin-cell MOQ (500+) | M | Cost | Grepow/PKCELL custom 202630; accept 300 MOQ; UN38.3 test report from vendor |
| Mirror polish yield (scratches at assembly) | M | Cosmetic rejects | Peelable PE film until packing; +10 % shells |
| 5 mm Z overrun | M | Spec miss | D-2 fallback; ±0.05 mm CNC tolerances on the ledge |
| Server notification spam | L | UX | Rate-limit 12/day default; quiet hours |
