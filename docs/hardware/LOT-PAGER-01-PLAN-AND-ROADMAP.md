<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT·PAGER — 01 · Plan, Analysis & Roadmap

**Doc:** LOT-PAGER-01 · **Rev:** 0.2 (2026-12-13) · **Owner:** Vadik, Inventor (COSMO® CIA) · **Status:** Plan, pre-EVT

`LOT·PAGER` is the working name for this device. Rename it whenever you like; nothing depends on the name.

---

## 1. What it is

A 40 × 40 mm stainless-steel square. It is a pocket or desk pager for LOT.

- **Back:** a blank, mirror-polished steel plate.
- **Front:** glass over an always-on monochrome screen, a small camera, and one **Copy** button.
- The device wakes on a schedule, pulls the latest autonomous notification from lot-systems.com ("Coffee time!"), shows it, and gives a soft tap through the steel.
- Pressing **Copy** sends the notification back to the user's **Log** tab as a `COPY:` entry.
- It measures the local climate (temperature, humidity, pressure, air quality) and reports it to the site.
- It charges without a cable: you lay it face-down on the LOT charger puck.

```
 FRONT (glass)                       BACK (polished 316L, mirror #8)
 ┌────────────────────────┐          ┌────────────────────────┐
 │ LOT                    │          │                        │
 │ ────────────────────── │          │                        │
 │ Coffee                 │          │        (blank)         │
 │ time!                  │          │                        │
 │                        │          │                        │
 │  (o) cam      [ Copy ] │          │                        │
 └────────────────────────┘          └────────────────────────┘
        40 × 40 × 5.0 mm, two steel parts: FRAME + BACK
```

## 2. How each requirement is covered

| # | Requirement | Answer | Where |
|---|---|---|---|
| 1 | PCBWay | PCBWay does the PCB (4-layer HDI, 0.6 mm), PCBA, CNC of the 316L steel and polishing. The charger puck PCB also goes to PCBWay. | LOT-PAGER-06 |
| 2 | Pager-like notification from the AI site | `GET /api/device/inbox`. The site writes `device_notify` log events; the device polls, then renders and chimes. **Pager Pulse** (S2) writes the autonomous lines: "Coffee time!" and air alerts. | LOT-PAGER-04 §6, -05 |
| 3 | 2-part stainless body | CNC 316L **frame** (glass pocket, display, camera and button openings) plus a polished **back plate** | LOT-PAGER-03 |
| 4 | 40 × 40 × 5 mm flat silver square | Rev B (DVT) targets 5.0 mm. Rev A (EVT) is allowed 6.5 mm to de-risk. | LOT-PAGER-03 §2 |
| 5 | Camera | Ultra-small DVP camera (GC0308-class, VGA) in a corner column, **off by default**. The opt-in driver `src/camera.cpp` was added in S2. | LOT-PAGER-08 §3 |
| 6 | LOT API connector | **Built this session:** `src/server/routes/device-api.ts`, mounted at `/api/device` | LOT-PAGER-04 |
| 7 | Result in PDF manuals | `docs/hardware/pdf/*.pdf`, generated from these Markdown sources | `hardware/lot-pager/tools/build_manuals.py` |
| 8 | Compress the information in each session | Server: `compressForDevice()` cuts text to 48 chars on a word boundary. Device: session state lives in about 120 B of RTC RAM; telemetry keeps only the latest value. | LOT-PAGER-04 §4, -05 §4 |
| 9 | Firmware documents | LOT-PAGER-05 plus `hardware/lot-pager/firmware/` | |
| 10 | Software to connect with firmware | `hardware/lot-pager/tools/lot_pager_bridge.py`: pair, provision over USB, simulate a pager, notify | LOT-PAGER-04 §6 |
| 11 | Separate documents | 00 index · 01 plan · 02 BOM · 03 mechanical · 04 API · 05 firmware · 06 manufacturing. Each has its own PDF. | |
| 12 | Charger | LOT Puck: USB-C in, NFC-WLC transmitter, felt-lined square pocket | **LOT-PAGER-07** |
| 13 | 100-unit run | Cost model, NRE, schedule, certification | LOT-PAGER-06 |
| 14 | Weather sensor | Bosch **BME688**: temperature, humidity, pressure and gas, behind an ePTFE vent. Pressure, humidity and gas feed Pulse; temperature is never shown as room temperature. | **LOT-PAGER-08** |
| 15 | AI-grade off-the-shelf sensors | BME688 with Bosch BSEC AI gas classification; BMI270 IMU with on-chip gesture and wrist AI; ESP32-S3 vector instructions for on-device ML | LOT-PAGER-02 |
| 16 | "Copy" button → signal to the Log tab | `POST /api/device/copy` creates a `device_copy` log. The Log tab renders it as **COPY:** with **FROM LOT·PAGER** underneath. **Built.** | LOT-PAGER-04 |
| 17 | One side is polished steel | Back plate: 316L mirror #8, no holes, no screws | LOT-PAGER-03 |
| 18 | Other side: camera, screen, button | Front glass: 1.28" memory LCD, camera aperture, capacitive Copy pad | LOT-PAGER-03 |
| 19 | Wireless charger | **NFC Wireless Charging (WLC)** through the front glass. Qi through steel is physically blocked (§4 R1). | **LOT-PAGER-07** |

## 3. Architecture

```
lot-systems.com (Fastify + Postgres)                 LOT·PAGER (ESP32-S3)
┌──────────────────────────────────────┐   HTTPS     ┌───────────────────────────────┐
│ AI jobs / user ──► Log(device_notify)│◄──────────► │ wake (timer | Copy | charger)  │
│ /api/device/inbox  ── compress 48ch ─┼──── GET ───►│ render memory LCD · piezo tap │
│ /api/device/copy   ◄─ Log(device_copy)◄── POST ────┤ Copy pad → POST               │
│ /api/device/telemetry ► user.metadata│◄── POST ────┤ BME688 · BMI270 · battery     │
│ /api/device/pair  (cookie) ─ JWT ────┼── USB via lot_pager_bridge.py ──► NVS token  │
└──────────────────────────────────────┘             └───────────────────────────────┘
```

**Why Wi-Fi and not a phone over BLE:** LOT is a PWA. iOS Safari has no Web Bluetooth, so a BLE relay would need a native app. Wi-Fi makes the pager independent of the phone. A BLE relay stays on the roadmap as a Phase 4 option.

## 4. Engineering analysis: the risks that decide the design

| ID | Risk | Severity | Analysis | Decision |
|---|---|---|---|---|
| R1 | **Wireless charging through steel** | Blocking | Stainless steel shields the field and heats up from eddy currents. Qi cannot pass through the back plate. A Qi coil is ≥ 20 mm with ferrite, which does not fit beside the display. | Use **NFC-WLC**, 13.56 MHz, about 0.25–1 W. Its loop antenna runs around the display perimeter under the front glass. The device charges **face-down** on a felt-topped puck. Factory pogo pads on the edge are the backup path. |
| R2 | **Radio inside a steel box** | High | The steel enclosure acts as a Faraday cage, so Wi-Fi only radiates through the glass. | Put the chip antenna under the glass in the bottom strip, with a keep-out area. On DVT, evaluate making the frame seam a slot antenna. Budget for an antenna-tuning session. |
| R3 | **5.0 mm total height** | High | Glass 0.55 + OCA 0.1 + LCD ~0.8 + PCB and parts 1.2 + battery 1.2 + piezo 0.25 + back 0.5 + clearance 0.4 = **5.0 mm, with zero margin**. | Rev A (EVT) at **6.5 mm** proves function. Rev B (DVT) reaches 5.0 mm with a 1.2 mm cell and HDI. |
| R4 | **Camera height** | High | VGA camera modules are about 2.5–3.5 mm tall. Under the glass and beside the battery there is a column about 3.7 mm deep. | The camera sits in that corner column through a PCB cutout, with no bump. If the module is taller than 3.3 mm, fall back to a 0.8 mm camera boss on the front. |
| R5 | **Battery life vs. pager feel** | Medium | Each wake costs about 3 s × 110 mA = 0.09 mAh (Wi-Fi plus TLS). | **Calm** (15 min): about 9 mAh/day, about 10 days on 100 mAh. **Pager** (5 min): about 27 mAh/day, about 3.5 days. **Live** (light sleep, DTIM): about 1.5 mA, about 2.5 days, best used on the charger. |
| R6 | **Weather accuracy** | Medium | Body heat and the user's hand bias temperature by +1–4 °C. The sensor reads the *local micro-climate*, not the outdoor forecast. | Measure 60 s after wake, when the radio is idle. Apply firmware compensation. The site fuses this with its existing weather API. |
| R7 | **Certification (FCC/CE)** for 100 sold units | High (cost) | ESP32-S3-PICO-1 is a SiP, not a pre-certified module, so selling it needs FCC Part 15C/B, ISED and CE-RED testing. A certified module (S3-MINI-1) is 2.4 mm thick and breaks the 5 mm target. | Budget about $12–20k for certification (LOT-PAGER-06), or ship the first batch as an **R&D Usership evaluation kit** only after a compliance consultant confirms the route. |
| R8 | **Custom LiPo MOQ** | Medium | A custom thin cell often has an MOQ of 500–1,000 pcs. | Use a catalogue thin cell (around 30 × 30 mm class) for 100 units, from a vendor that holds UN38.3 and IEC 62133 certificates. |
| R9 | **Camera privacy** | Product/trust | A camera on a device that is always connected needs a clear trust model. | Off by default. Turning it on needs an explicit setting on the site. Capture happens only on a long-press of Copy. Images upload to the user's own Log, are never analysed in the background, and the first frame shows a visible "CAM" banner. |

## 5. Roadmap

| Phase | Window (target) | Output | Exit gate |
|---|---|---|---|
| **P0 · Software spine** | **Done in this session** | `/api/device` connector, `device_copy` and `device_notify` in the Log tab, firmware skeleton, bridge CLI, docs and PDFs | Server typechecks; `simulate` round-trip against staging |
| **P1 · Dev-kit proto** | Wk 1–3 | ESP32-S3 DevKitC, Sharp LS013B7DH03 breakout, BME688 breakout and piezo on a breadboard, running the real API | 24 h soak, Copy shows in the Log tab, more than 95 % of polls succeed |
| **P2 · Pager Pulse (AI)** — *software half done in S2* | Wk 2–4 | Scheduled job that writes ≤ 48-char `device_notify` nudges from LOT's circadian, self-care and weather signals ("Coffee time!", "Water.", "Walk — 14°C, dry."). AI summary maps long events (assembly_directive, lot_ai_story) into the inbox. Settings → Devices UI (pair, revoke, mode). | 7-day dogfood, at most 6 nudges a day, none at night |
| **P3 · EVT (Rev A)** | Wk 4–10 | Custom 4-layer PCB at 6.5 mm, CNC 316L frame and back ×10 at PCBWay, NFC-WLC puck ×5, antenna tune | 10 units working, charging at ≥ 250 mW, Wi-Fi RSSI within 6 dB of a dev kit |
| **P4 · DVT (Rev B)** | Wk 10–18 | 5.0 mm stack, HDI board, mirror-polish process, ePTFE vent, camera column, ULP VCOM, TLS pinning, OTA. 20 units. | Drop test 1.2 m ×10, 48 h humidity soak, 7-day battery in Calm mode |
| **P5 · Certification** | Wk 14–22 | FCC/ISED/CE pre-scan, then formal tests; UN38.3 docs for the cell | Grants issued |
| **P6 · PVT + 100-unit run** | Wk 20–28 | 100 units, fixtures, end-of-line test (`lot_pager_bridge.py info` + RF + charge), packaging, PDF manuals in the box (QR code) | Yield ≥ 95 %; units shipped to the Usership and R&D tiers |

## 6. Open decisions for Vadik

1. **Thickness or camera.** Is a 0.8 mm camera boss acceptable if the corner column does not fit? A plain 5.0 mm slab without a camera is the cleaner object.
2. **Certification route** (R7): full FCC/CE, about $12–20k, or an evaluation-kit batch first.
3. **Notification cadence default**: Calm (15 min) or Pager (5 min).
4. **Back-plate marking**: a fully blank mirror, or a micro laser-etched LOT mark on the *inside* only.

## 7. Roadmap analysis (S2, 2026-12-13)

**Critical path.** No software item is on the critical path any more. The program waits on three human actions:

1. **Buy the P1 dev-kit list** (about $120 per kit plus about $250 of shared tools). Until hardware exists, firmware cannot be compiled on target, battery numbers stay modelled, and RF risks R1 and R2 stay open.
2. **Answer D1 (camera)** before EVT CAD is frozen. It decides the Z stack and the frame CNC program.
3. **Choose the certification route (D2)** by week 10. FCC and CE lab slots book 4–6 weeks out.

**Earliest dates if parts are ordered this week:** P1 soak done by about 2027-01-08 · EVT Rev A ×10 in hand by about 2027-02-19 · DVT by about 2027-04-16 · 100 units by about 2027-06-25 (26 weeks, holiday shipping slack included).

**Risk movement this session:**

| ID | Before | After | Why |
|---|---|---|---|
| R1 (charging) | Blocking | High | The magnet-alignment error was found and replaced by a pocket. The NFC-WLC path still needs measurement at EVT. |
| R5 (battery) | Medium | Medium | Pulse adds no wakes because it is generated on the server during the normal poll. |
| R9 (camera trust) | Product | Lower | Compile-time and per-user opt-in, plus a fixed capture policy (LOT-PAGER-08 §3) |
| NEW R10 (program drift) | — | **High** | Eight restarts in 13 days (LOT-PAGER-09 §3). Fixed by the continuity rule; needs D5. |

## 8. Notes on sources

`brand.lot-systems.com`, `lot-systems.com/about` and `institute.lot-systems.com/cqgs.html` could not be reached from the build environment, because the hosts are not in the network allow-list. Brand and tone come from the in-repo `docs/technical/LOT-STYLE-GUIDE.md`: monochrome, no emoji, periods over symbols ("Done."), and an opacity hierarchy. That is why the device UI is a black-on-silver memory LCD with plain text. CQGS alignment should be reviewed once those pages can be read.
