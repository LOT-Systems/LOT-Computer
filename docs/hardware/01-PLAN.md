# 01 — LOT Tile: Plan, Architecture & Roadmap Analysis

Document LOT-HW-01 · v0.1 · 2026-12-03 · Author: Claude Code session for S-2 (Vadik Marmeladov)

---

## 1. One-line definition

**LOT Tile** is a 40 × 40 × 5 mm two-part stainless-steel pager. It shows autonomous AI
notifications from lot-systems.com on a low-power screen. One button sends ("copies") the
current message back to the user's Log tab. It also carries a camera and an environmental
("weather") sensor, and it charges wirelessly.

## 2. Requirements trace

Every numbered line from the brief has one row here, so nothing is lost between sessions.

| Req | Brief | Design answer | Doc | Status |
|----:|-------|---------------|-----|--------|
| 1 | PCBWay | PCB fab, PCBA (turnkey parts), CNC stainless and finishing all at PCBWay. One vendor, one order thread | 08 | Planned |
| 2 | Pager-like notification from AI-powered site | Site-side **Tile Inbox** queue, filled by the existing LOT AI engine. The device polls it while asleep and the message stays on screen at zero power | 06 | Spec'd |
| 3 | 2-part stainless body | Part A: polished back shell (cup). Part B: front frame holding the glass. Joined by 4× M1.0 screws hidden under the frame plus a gasket | 03 | Spec'd |
| 4 | Flat silver square 4 × 4 cm × 5 mm | 40.0 × 40.0 × 5.0 mm, R3 corners. **5.0 mm has no margin (see Risk R-1)** | 03 | At risk |
| 5 | Camera | Himax HM01B0 ultra-low-power 320×320 sensor (TinyML-grade), in a cutout through the PCB | 02/04 | Spec'd |
| 6 | Use LOT API connector | `/api/device/v1/*` on the existing Fastify server, with a device-token auth layer | 06 | Spec'd, not coded |
| 7 | Result in PDF manuals | User manual + firmware manual rendered to PDF by `build-pdf.cjs` | M1/M2 | Done (v0.1) |
| 8 | Compress info each session | (a) every session report opens with a ≤12-line **capsule**; (b) the device protocol uses compact payloads (≤64-char messages, short keys) | sessions/, 06 | Done |
| 9 | Firmware documents | 05-FIRMWARE + FIRMWARE-MANUAL + `firmware/` skeleton | 05 | v0.1 |
| 10 | Software to connect with firmware | Provisioning CLI/web page + server connector | 07 | Spec'd |
| 11 | Separate documents | One file per discipline (this folder) | README | Done |
| 12 | Charger | LOT charging puck (USB-C in) | 09 | Spec'd |
| 13 | 100-unit run | Costed and planned. Panelised PCBA ×100 plus CNC ×100 | 02/08 | Costed |
| 14 | Weather sensor | Bosch **BME688**: temperature, humidity, pressure and gas (VOC/air quality) | 02 | Spec'd |
| 15 | AI-grade off-the-shelf sensors | BME688 (Bosch AI-Studio-trainable gas classes), BMI270 IMU (on-chip gesture/tap AI), HM01B0 (TinyML vision) | 02 | Spec'd |
| 16 | Button "Copy" → signal back to Log tab | Button → `POST /api/device/v1/copy` → server writes `Log{event:'device_copy'}` → shows in the Log tab | 06 | Spec'd |
| 17 | One side polished stainless | Back shell 316L, mirror #8 polish | 03 | Spec'd |
| 18 | Other side: camera, screen, button | Front: 1.28" memory LCD, camera lens, one metal-dome button | 03 | Spec'd |
| 19 | Wireless charger | Receiver coil behind the **front glass**, because RF and magnetic fields cannot pass through stainless. You charge it face-down on the puck | 03/09 | Spec'd (R-2) |

## 3. System architecture

```
   lot-systems.com (existing Fastify + Postgres + AI engine)
   ┌──────────────────────────────────────────────────────────┐
   │ AI engine ──► Tile Inbox queue (per device)              │
   │                    ▲                │                    │
   │  Settings › Devices│(pair code)     │ GET /inbox         │
   │                    │                ▼                    │
   │ Log tab ◄── Log{event:'device_copy'} ◄── POST /copy      │
   │ Weather/ctx ◄────── POST /telemetry (BME688, battery)    │
   └──────────────────────────────▲───────────────────────────┘
                                  │ HTTPS (TLS 1.2+, device token)
                                  │ Wi-Fi 2.4 GHz
   LOT Tile ──────────────────────┴───────────────────────────
   ESP32-S3 ── SPI ── Sharp Memory LCD 1.28" 128×128 (holds image at ~0 W)
            ── DVP ── HM01B0 camera (off by default)
            ── I²C ── BME688 (weather/air) · BMI270 (tap/lift wake) · fuel gauge
            ── GPIO ─ Copy button (metal dome, wake source)
   Power: LiPo ~100 mAh ── charger IC ── Qi/WLC receiver coil (front)
```

**Why these choices:**

- **ESP32-S3.** It is the only small, cheap MCU with Wi-Fi, BLE, a camera (DVP) interface, PSRAM and mature TLS. Wi-Fi lets the Tile reach lot-systems.com directly, so it needs no phone app. That matches the pager idea.
- **Sharp Memory LCD.** It is mirror-like and silver-toned, readable in sunlight and under 1 mm thick. It keeps the last message visible with the MCU asleep, so a "pager" costs almost no power at rest. It is monochrome, which fits the LOT style guide: no decorative colour, "Done." not "Done ✓".
- **Polling, not push.** Keeping a connection open for push would drain a 100 mAh cell in hours. Polling every 10 minutes plus an instant poll on button or tap gives multi-day battery life (§5).

## 4. Roadmap

| Phase | Goal | Exit criteria | Est. duration | Est. cost |
|-------|------|---------------|---------------|-----------|
| **P0 Spec** (this session) | Plan, BOM, docs, protocol | Docs merged; S-2 answers D-1…D-5 | 1 session | $0 |
| **P1 Dev-kit proto** | Prove the end-to-end loop on off-the-shelf boards | A message typed on the site appears on the LCD; Copy shows up in the Log tab | 1–2 weeks | ~$150 |
| **P1-S Server connector** | Implement `/api/device/v1/*` + DB migration + Settings › Devices UI | Endpoints green in CI, pairing works | 2–3 sessions | $0 |
| **P2 EVT PCB** | First custom PCB at 40×40 (relaxed 6 mm stack) | 5 boards boot, all sensors read, RF ≥ −70 dBm at 5 m | 3–4 weeks (fab + DHL) | ~$600 |
| **P3 Enclosure samples** | CNC 5 sets of 316L shells, 2 finishes | Fit check, polish quality, RF through glass OK | 2–3 weeks (parallel to P2) | ~$500 |
| **P4 DVT ×10** | Integrated units at target 5.0 mm, charger puck | 7-day battery, drop test 1 m, charge temp < 40 °C | 4 weeks | ~$1,200 |
| **P5 Certification** | FCC Part 15 (+ CE if shipping to the EU) | Grants/test reports | 4–8 weeks | $3k–$12k (D-4) |
| **P6 PVT/MP ×100** | 100 units + 100 pucks + PDF manuals in box | Yield ≥ 95%, all units paired by QA script | 4–6 weeks | ~$9–12k (02-BOM) |

**Critical path:** P1 → P2 → P4 → P5 → P6. The enclosure (P3) and the server connector (P1-S) run in parallel. The realistic earliest date for 100 units is **about 4–5 months** from S-2 sign-off.

### Roadmap analysis

1. **Software ships first and costs nothing.** The server connector (P1-S) can be built in the
   repo now and tested with a desktop simulator (`firmware/sim/`) before any hardware exists.
   It is the right thing for the next sessions.
2. **The 5 mm thickness is the real program risk, not electronics.** Every millimetre decision
   (pre-certified module vs bare chip, battery size, coil) cascades. The plan prototypes at 6 mm
   and earns 5 mm at DVT.
3. **Stainless steel blocks both Wi-Fi and wireless charging.** Everything RF and inductive has
   to go through the front glass. The camera/button strip doubles as the antenna window. This
   decision shapes the whole layout and is locked in early.
4. **Certification decides module vs chip.** A pre-certified ESP32-S3-MINI-1 module makes FCC
   far cheaper (modular grant, unintentional-radiator testing only). It is 2.4 mm thick but
   still fits the stack (03). Recommendation: **use the module for the 100-unit run.**
5. **A 100-unit run is CNC territory, not MIM or stamping.** CNC 316L plus hand-polishing at
   PCBWay is about $25–45 per set at 100 pcs. Tooling-based processes only pay off at 1k+.

## 5. Power budget (estimate, verify in P1)

| State | Current | Duty | mAh/day |
|-------|---------|------|---------|
| Deep sleep (RTC + IMU wake + LCD hold) | ~25 µA | 24 h | 0.6 |
| Wi-Fi wake + TLS poll | ~120 mA avg × 2.5 s | 144/day (10 min) | 12.0 |
| Copy press (poll + post) | ~120 mA × 3 s | 10/day | 1.0 |
| BME688 reading (ULP mode, 3 s) | — | — | 0.3 |
| Camera frame + upload | ~150 mA × 4 s | 2/day | 0.3 |
| **Total** | | | **≈ 14 mAh/day** |

With a ~100 mAh cell that is about **6–7 days**. At 30-minute polling it is about **14 days**.
Quiet hours (no polling 23:00–07:00 local time) add about 30%.

## 6. Risk register

| ID | Risk | Impact | Mitigation |
|----|------|--------|------------|
| R-1 | 5.0 mm stack has zero tolerance | Can't close the body | EVT at 6.0 mm; custom 2.0 mm LiPo; 0.6 mm PCB; S-2 decision D-2 |
| R-2 | Wireless charging through steel is impossible | Req 19 fails | Coil behind the front glass, charged face-down on the puck. Fallback: 2-pin magnetic pogo on the edge |
| R-3 | Wi-Fi antenna inside a steel box | No connectivity | Antenna under the glass strip, keep-out zone, RF test in P2/P3 |
| R-4 | Polished steel shows scratches and fingerprints | Cosmetic returns | PVD clear/anti-fingerprint coat option; microfibre pouch in the box |
| R-5 | Camera privacy | Trust | Camera off by default, hardware LED indicator, frames sent only on explicit long-press |
| R-6 | FCC/CE cost vs 100 units | Budget | Pre-certified module; ask whether units are internal/beta (D-4) |
| R-7 | LiPo shipping (UN38.3) | Logistics | Battery vendor supplies UN38.3 + MSDS; ship installed in device |
| R-8 | The brand sites were unreachable from this session (network policy) | Brand fidelity | Re-verify against brand.lot-systems.com next session once domains are allowed |

## 7. Decisions needed from S-2

| ID | Question | Recommendation |
|----|----------|----------------|
| D-1 | Wireless charging face-down on the glass side (Qi-style coil), or magnetic pogo pins on the edge? | Face-down wireless (meets req 19), with pogo as a hidden test/fallback pad |
| D-2 | Is 5.0 mm a hard limit, or is 5.5–6.0 mm acceptable for v1? | Accept 6.0 mm for EVT, target 5.0 mm at DVT |
| D-3 | What is the camera for (journal photo to Log? scanning? presence)? | Long-press → photo posted to the Log as an attachment |
| D-4 | Are the 100 units sold, or given out as internal/beta? Which markets? | If internal or beta, defer CE and do FCC only |
| D-5 | Product name and engraving text on the polished back | "LOT" mark + serial, laser-engraved |
