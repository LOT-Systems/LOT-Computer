# 01 · Plan and roadmap: LOT-01

## 1. Goal

Ship **100 working LOT-01 units** that:

- receive autonomous notes from lot-systems.com and show them as a pager would;
- write the note on screen to the user's Log tab when **Copy** is pressed;
- report room weather (temperature, humidity, pressure, air quality) to the site;
- charge wirelessly;
- live inside a 40 × 40 × 5 mm two-part stainless steel body.

## 2. System architecture

```
 lot-systems.com (Fastify + Postgres)                 LOT-01 (ESP32-S3)
 ┌───────────────────────────────────┐   HTTPS/Wi-Fi  ┌──────────────────────────┐
 │ /api/devices/*   owner: pair,     │◄──────────────►│ wake: timer 15 min | Copy │
 │                  notify, revoke   │                │ sense: BME688, battery   │
 │ /api/device/v1/* device: pull,    │                │ pull → screen + buzz     │
 │                  copy, telemetry  │                │ copy → Log tab           │
 │ Log tab ← device_copy events      │                │ deep sleep (≈15 µA)      │
 │ AI notes (aiEngineManager, ≤1/h)  │                └──────────────────────────┘
 └───────────────────────────────────┘                    ▲ NFC wireless charge 13.56 MHz
                                                  ┌───────┴──────────┐
                                                  │ LOT Dock (PTX130W)│ USB-C
                                                  └──────────────────┘
```

## 3. Key decisions

| ID | Decision | Why | Alternative that was rejected |
|----|----------|-----|-------------------------------|
| D-01 | **ESP32-S3-PICO-1-N8R8** SiP (7 × 7 mm) | Wi-Fi straight to the site; camera (DVP) interface; vector instructions for on-device AI; PSRAM for frames | nRF52 with a phone bridge: needs an app, so it is not a standalone pager |
| D-02 | **Sharp memory LCD 1.28″ 128×128** (LS013B7DH03, 0.745 mm thick) | Silver-white reflective look that matches the steel; holds the image at µW; thinnest option | OLED: too much power for an always-on screen. E-ink: too thick, and its refresh flash is not calm |
| D-03 | **NFC wireless charging** (Renesas PTX30W in the device, PTX130W in the dock), charging through the glass face | Stainless steel blocks Qi (eddy currents and heat). A 13.56 MHz loop can run around the display under the glass | Qi through the back would put a glass window in the polished side, which breaks item 17 |
| D-04 | Glass face window: the front is a steel bezel plate with one 0.55 mm glass window over screen, camera and antennas | Wi-Fi and NFC need a radio window; a fully steel body is a Faraday cage | — |
| D-05 | **Poll, not push**: wake every 15 min; the server can ask for 60 s while notes are queued | Keeps the battery at about 6 days. True push (Wi-Fi light sleep) costs 1–2 mA, which gives about 1 day | MQTT always-on: battery life too short at this size |
| D-06 | Tokens stored only as sha256 in `user.metadata.lotDevices` | No database migration needed for a 100-unit run; tokens can be revoked | New `devices` table: move to this if the fleet grows past about 1,000 |
| D-07 | Rule-based notes first, AI notes second, at most 1 AI call per user per hour | Deterministic, offline-safe and cheap; AI is used only when no rule fires | AI on every poll: 9,600 calls a day for 100 units |
| D-08 | 1 Hz VCOM for the memory LCD comes from the RTC CLKOUT (RV-3028-C7) during deep sleep | The LCD needs AC VCOM or the panel slowly degrades; the MCU is asleep | Waking the MCU every second: about 10× the sleep current |

## 4. Roadmap

| Phase | Window | Exit criteria | Spend (est.) |
|-------|--------|---------------|--------------|
| **P0 Definition** | 15–31 Dec 2026 | This doc set; server connector merged to staging; dev-kit parts ordered | $0 + dev kit about $256 (02 §A, S18) |
| **P1 Proto-0 (dev kit)** | Jan 2027, 3 weeks | ESP32-S3-DevKitC-1 + the real Sharp screen + BME688 board run this firmware against **staging**. The [bench test plan](10-BENCH-TEST-PLAN.md) is filled in | in P0 |
| **P2 EVT** | Feb–Mar 2027, 6 weeks | Rev A 4-layer 0.6 mm PCB from PCBWay (10 assembled). Aluminium CNC mock body. NFC charging working on the eval kit. Firmware 0.2 (BSEC2 IAQ, RTC VCOM, OTA) | about $2.5k |
| **P3 DVT** | Apr–May 2027, 8 weeks | Rev B PCB. **316L stainless** two-part body from PCBWay CNC, 10 sets, mirror-polished back. Antenna tuned inside the metal. Custom 2.0 mm cell qualified. FCC/CE pre-scan. Dock rev A | about $9k |
| **P4 PVT / pilot** | Jun 2027, 4 weeks | 110 units built (10 spare). Test jig. 100 % functional test. Certification filed | about $14k + certification |
| **P5 Ship 100** | Jul–Aug 2027 | Units paired, boxed with the PDF manual and dock, delivered | Logistics |

## 5. Roadmap analysis (critical path and risks)

**Status on 2 January 2027: P0 has overrun.** It ended on 31 December without its exit: the dev kit is not ordered (Q4) and the connector
is not merged (Q8). P1 cannot start without the kit, so every later date now moves day by day. Shipping in July or August holds only if the kit is
ordered in the first days of January.

**Critical path:** custom battery cell (6–8 weeks of tooling) → DVT stack-up freeze → stainless CNC (2–3 weeks plus polish) → certification (4–8 weeks). Order the battery samples in P1, not in P3.

| Risk | Severity | What happens | Mitigation |
|------|----------|--------------|------------|
| R1: Wi-Fi peak current (≈300 mA) from a 40–60 mAh 2 mm cell | **High** | Brown-out during the TLS handshake | Specify a cell rated ≥ 3C pulse. Add 2 × 100 µF ceramic bulk capacitors on VBAT (moved from 3V3 in S09) and cap TX power at 13 dBm. Measure in P1. Fallback: 6 mm body with a 3 mm, about 110 mAh cell |
| R2: Certification. The PICO-1 SiP has **no modular FCC grant** | **High** | Full Part 15C intentional-radiator testing (≈$10–20k) | Budget it in P4, or swap to ESP32-S3-MINI-1 (pre-certified, 2.4 mm: fits only under the display zone; see 06 §3) |
| R3: RF detuning inside the stainless body | **High** (raised Session 07) | Short Wi-Fi range, or none | Session 10: the only Johanson 0603 part that fits radiates 26–48 % on its own test boards, before our steel. The CAD allows only 1.95 mm from antenna to steel, not 3 mm, with a steel floor behind it. Measure range early: antenna coupon + a metal body before the Rev A layout is frozen |
| R4: 5.0 mm Z-height | Medium | Stack overflow | First tolerance stack in Session 08 (06 §4a): the cell must be ordered as **2.00 mm maximum**. Then it passes by RSS (0.26 mm left, 0.20 needed), but not in the worst case (0.05). Reserve: 0.4 mm PCB, +0.20 mm |
| R5: Mirror polish yield on 316L | Medium | Scratches, cost +300 % | Polish after assembly fit. Protective film. 10 % spare housings |
| R6: NFC WLC dock availability | Low–medium | No off-the-shelf dock exists | Build the dock ourselves (07), using the same PCBWay order |
| R10: 3V3 regulator under-sized (found Session 04) | High → **Low** | Brown-out resets on every Wi-Fi TX burst | BQ25120A buck is 300 mA, peak load ≈505 mA. Rev A adds TPS62840 (750 mA). `gen_netlist.py` rail-budget rule gates it |
| R11: LCD sees 32 kHz VCOM before first flash (found Session 05) | Medium → **Low** | Panel image fade / long-term damage on boards that sit unflashed | RV-3028 ships with CLKOUT at 32 kHz. FW 0.1.1 sets 1 Hz on first boot; factory test checks 1 Hz; keep the time between PCBA and first flash short |
| R12: dock detect from charger status (found Session 06) | Medium | A unit on battery read as "docked" would refuse ship mode at the jig, or show the wrong charging label | FW-04 rule: VIN present = charging, done, or ready without VIN_UV. Confirm on the BQ25120A EVM (FW-12); fallback is the PTX30W IRQ line (GPIO 42) as a second dock signal |
| R13: camera and LCD flex routing (found Session 07) | **High** (raised Session 09) | Only 0.15 mm between board edge and steel, so the LCD flex cannot fold around the edge | Notch cut in the left board edge in Session 10 (06 §6a). Position is provisional until the Sharp drawing is read |
| R15: regulator and motor configuration (found Session 09) | High → **Low** | Rev A as drawn would have given 1.8 V instead of 3.3 V, so no board would have started | Fixed in the netlist; `gen_netlist.py` now checks these values. Every setting resistor and strap pin gets a source before the PCB order |
| R16: a listed part that is not the size in the CAD (found Session 10) | Medium → **Low** | The antenna in the buying list was 1.3 mm high; 1.0 mm is free. It would have been found at assembly | Part changed. The placement check now compares each size with the real footprint, where one exists; 9 parts still have none (S11) |
| R14: screen blank between wakes (found Session 08) | High → **Low** | Firmware 0.1.0–0.1.2 never drove the LCD DISP pin. LOW means an all-white screen, so no note would have been visible | Fixed in 0.1.3: DISP is held HIGH through deep sleep. `check_pinmap.py` now fails on any pin the firmware names but never uses. Confirm on the dev kit |
| R17: battery charger set up wrongly (found Session 11) | **High** → Low | 200 mA into a cell of about 50 mAh (4C), and a temperature check that did not work | Fixed in the netlist, with rules that reject it. Doc 08 measures the current before a cell is connected. Open the TI pin table once before the PCB order |
| R18: camera IO supply above its rating (found Session 11) | Medium | 3.3 V on a pin rated 3.0 V: long-term camera reliability | S12: diode D1 brings it to about 3.0 V, 3.1 V in standby. Measure on the dev kit (03 §13) |
| R19: the screen may be going out of production (found Session 12) | **High** | Mouser lists the LS013B7DH03 as obsolete, DigiKey as active with 20 to 28 weeks lead time. The body, glass and board are built around it | Ask Sharp or DigiKey for the status in writing. If it is ending, buy 120 now (about $1.6k). The LS013B7DH05 (144 × 168) is active but has a different outline, so it means a new face |
| R20: camera standby current (found Session 12) | Medium | 3 to 142 µA depending on the datasheet copy; no power-down pin. Worst case 4.5 days per charge instead of 6 | Measure in P1. If high, add a supply switch in Rev B |
| R21: motor overdriven (found Session 13) | Medium → **Low** | 2.2 V RMS on a motor with a 1.85 V maximum, on every buzz | Voltage set by the firmware, clamped at the maximum; the netlist check rejects a fixed level. Measured before a motor is soldered |
| R22: screen connector mirrored (found Session 13) | Medium | Folding the cable can reverse the pin order: the screen would not work on any board | Test 2.4 with a real screen before routing |
| R23: pager notes repeat (found Session 14) | High → **Low** | In a dry room or at altitude: 96 buzzes a day, 34 at night, and "Coffee time!" never shown | Fixed on the site, with a simulated device day in CI. Quiet hours 22:00 to 06:30 added |
| R24: release key lost or leaked (Session 14) | Medium | Lost: delivered units cannot be updated. Leaked: others can sign firmware for them | Made and kept by Vadik only, one offline backup, never in the repo (05 §8, Q17) |
| R25: Copy key on the boot pin (found Session 15) | Medium → **Low** | Key held while the unit is docked for the first time, or while the battery voltage dips: the chip waits for a firmware download. The device looks dead | Key moved to GPIO 7; the pin map and netlist checks reject it on GPIO 0. Free now, a new board after routing |
| R26: key held down (found Session 15) | Medium → **Low** | A key pressed in a bag woke the device again and again: one Log entry every few seconds until the battery is empty | Firmware 0.1.7 waits for the release. Test 3.12 |
| R27: pairing code not readable by our camera (found Session 16) | High → **Medium** | On a dark theme no unit could have been paired without a cable; on a light one only at very short distance | Code redrawn on the site, lens correction in the firmware, a simulated camera in CI. Stays Medium until a real module has taken a picture (3.14, 3.15) |
| R28: camera optics not from our own part (Session 16) | Medium | The lens figures are from another product with the same family of module | The firmware tries several lens curves. Read the drawing (Q14) or measure (3.14) |
| R29: notes unreadable in Russian (found Session 15, fixed Session 17) | Medium → **Low** | Every Russian letter was shown as `?` | Own letters in firmware 0.1.9, a test for all 74. Check readability on the real screen (2.6) |
| R30: false double taps (Session 18) | Medium | In a bag, or on a desk, LOT-01 could check for notes again and again and empty its battery | Tap checks are limited to about one per poll, so at worst 3 days instead of 6. Tap strength to be set on the real body (3.20) |
| R31: software far ahead of hardware (Session 18) | **High** | Seven features have never run on a chip. Each one can hide a fault that only the bench shows, and they will all show up in the same week | Order kit 1 (Q4). Until it arrives, sessions should add tests and documents rather than features |
| R9: Pin map errors reaching the PCB order | Medium → **Low** | A respin costs ≈ 3 weeks and ≈ $1.5k | Session 03 found 3 (camera on USB pins, no tap-wake pin, no charger /CD pin). `check_pinmap.py` now gates every change |
| R7: lot-systems.com brand pages not reachable from the build sandbox | Low | Brand alignment is not yet verified against brand.lot-systems.com | Allow those domains in the session's network settings; revisit the docs in Session 02 |

## 6. Software roadmap (site side)

| Version | Scope | Status |
|---------|-------|--------|
| C-0.1 | `/api/device/v1/pull`, `/copy`, `/telemetry`; owner `/api/devices/pair`, `/notify`, `DELETE /:id`; `device_copy` shown in the Log tab | **Done this session** |
| C-0.2 | Settings UI: "Devices" panel with a pairing QR code (token + Wi-Fi in a QR that the device camera reads) | **Done** (S03); readable by the camera since Session 16 |
| C-0.3 | Notes from existing site signals (Memory engine, circadian, Self-care) instead of fixed rules | Planned |
| C-0.4 | OTA firmware channel: `/api/device/v1/fw` (signed images) | **Done in code (Session 14)**; needs the release key (Q17) |
| C-0.5 | Long-press Copy sends a camera snapshot (320×320 mono) to the Log tab | Planned |
