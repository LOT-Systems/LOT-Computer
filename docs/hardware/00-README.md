# LOT-01 — Hardware Computer for lot-systems.com

**Codename:** LOT-01 · **Form:** 40 × 40 × 5 mm, two-part stainless steel · **Run:** 100 units
**Owner:** Vadik, Inventor · COSMO® CIA · **Doc set opened:** 2026-12-15 (Session 01)

LOT-01 is a pocket-sized pager for lot-systems.com. One face is mirror-polished stainless steel.
The other face holds a small always-on silver screen, a camera and one button.
The site sends calm, autonomous notes ("Coffee time!"). The device buzzes once and shows the note.
When you press **Copy**, the note is written to the **Log** tab on lot-systems.com.

```
   POLISHED SIDE                    FACE SIDE
  ┌──────────────┐               ┌──────────────┐
  │              │               │ ┌──────────┐ │
  │   (mirror)   │               │ │ Coffee   │ │
  │              │               │ │ time!    │ │
  │              │               │ └──────────┘ │
  └──────────────┘               │   (COPY)  ◉  │ camera
       40 mm                     └──────────────┘
```

## Document set (separate documents, one concern each)

| # | Document | What it decides |
|---|----------|-----------------|
| 00 | [State capsule](00-STATE-CAPSULE.md) | **Read first.** Compressed state, cross-session consolidation, open decisions |
| 01 | [Plan and roadmap](01-PLAN-AND-ROADMAP.md) | Phases, dates, decisions, risks, roadmap analysis |
| 02 | [Bill of materials and buying list](02-BOM-BUYING-LIST.md) | Parts, links, 100-unit quantities, cost |
| 03 | [Electronics and PCB (PCBWay)](03-ELECTRONICS-PCB.md) | Block diagram, pin map, PCBWay order spec |
| 04 | [Firmware](04-FIRMWARE.md) | Wake cycle, power budget, provisioning, OTA |
| 05 | [LOT API connector](05-LOT-API-CONNECTOR.md) | Device ↔ site protocol (live in this repo) |
| 06 | [Mechanical: stainless body](06-MECHANICAL-ENCLOSURE.md) | Two-part 316L body, Z stack-up, 5 mm feasibility |
| 07 | [Wireless charger](07-CHARGER.md) | Why Qi fails through steel; NFC charging dock |
| 08 | [Manufacturing: 100-unit run](08-MANUFACTURING-100.md) | Test jig, QA, certification, logistics |
| 09 | [User manual](09-USER-MANUAL.md) | The manual that ships in the box |
| 10 | [Bench test plan](10-BENCH-TEST-PLAN.md) | What to test with the dev kit, and the pass limits (Session 13) |
| — | [Session reports](sessions/) | One compressed report after every session (latest: [S18](sessions/LOT-HW-SR-20270102-18.md)) |
| — | [Schematic Rev A (PDF)](pdf/LOT-01-SCHEMATIC-REV-A.pdf) | One A2 sheet, generated from the netlist (Session 10) |
| — | [PDF manuals](pdf/) | PDFs built from these documents |

## Where things live in the repo

| Path | Contents |
|------|----------|
| `src/server/routes/device-api.ts` | The LOT API connector (server side): `/api/device/v1/*`, `/api/devices/*` |
| `src/client/components/Logs.tsx` | Renders `device_copy` events as `COPY:` blocks in the Log tab |
| `hardware/lot-01/firmware/` | ESP32-S3 firmware (PlatformIO) |
| `hardware/lot-01/tools/lotctl.py` | Host software: pair, provision over USB, simulate a device, push notes |
| `hardware/lot-01/tools/build-pdfs.sh` | Builds `docs/hardware/pdf/*.pdf` from these documents |
| `hardware/lot-01/tests/connector.test.mjs` | Unit checks for the connector (no database) |
| `hardware/lot-01/tools/gen-ca.sh` | Regenerates the firmware's pinned root CAs (`firmware/src/ca.h`) |
| `src/client/components/DevicesSettings.tsx` | Settings → Devices: pair, QR code, test note, unpair (Session 03) |
| `hardware/lot-01/pcb/rev-a-pinmap.csv` | Rev A pin map, the source of truth for the schematic (Session 03) |
| `hardware/lot-01/tools/check_pinmap.py` | Checks the pin map against `config.h` and the ESP32-S3 rules |
| `hardware/lot-01/firmware/src/pair_payload.h` | QR pairing payload parser, with `tests/pair_payload_test.cpp` and `tests/pair_payload.test.mjs` |
| `hardware/lot-01/tools/gen_netlist.py` | Rev A netlist generator + electrical rule check (Session 04) |
| `hardware/lot-01/tools/gen_kicad_sym.py` | KiCad 8 symbol library from the netlist part list + check (Session 05) |
| `hardware/lot-01/tools/check_partitions.py` | 8 MB partition table + firmware size check (Session 05) |
| `hardware/lot-01/pcb/lib/` | `lot01.kicad_sym` symbols, `footprint-status.md` land-pattern sources |
| `hardware/lot-01/pcb/lot-01-rev-a.net` · `lot-01-rev-a-nets.md` | Generated KiCad netlist and readable net list / ERC report |
| `hardware/lot-01/mech/` | Enclosure CAD: `enclosure.py`, STEP files, fit report, renders (Session 07) |
| `hardware/lot-01/mech/tolerance.py` · `drawing.py` | Tolerance stacks and the [PCBWay body drawing](../../hardware/lot-01/mech/drawing/LOT01-body-drawing.pdf) (Session 08) |
| `hardware/lot-01/mech/pcb_outline.py` · `pcb/lot-01-rev-a-outline.kicad_pcb` | Board outline for KiCad, cut from the body CAD (Session 08) |
| `hardware/lot-01/mech/placement.py` · `pcb/placement.csv` | Component placement and its checker (Session 09) |
| `hardware/lot-01/pcb/lot-01-rev-a.kicad_pro` | **The KiCad 8 project: open this.** Schematic and board with parts and nets, not routed (Session 10) |
| `hardware/lot-01/tools/gen_schematic.py` · `gen_board.py` · `check_kicad.py` | Generate the schematic and the board; KiCad checks both (Session 10) |
| `hardware/lot-01/pcb/lib/u1-pads.csv` | ESP32-S3-PICO-1 pad numbers, checked against the pin map (Session 11) |
| `hardware/lot-01/tests/netlist_rules_test.py` | Proves the netlist check rejects the charger, antenna, screen clock, camera, motor and boot pin faults (Sessions 11 to 15) |
| `hardware/lot-01/firmware/src/note_layout.h` | Text size and word wrap for notes (Session 08), letters (Session 17), 24 host checks |
| `hardware/lot-01/firmware/src/haptic.h` | Motor voltage, clamped to the motor maximum, 7 host checks (Session 13) |
| `src/server/routes/device-firmware.ts` · `hardware/lot-01/tools/fw_release.py` | Firmware updates: what the site offers, and the signing tool (Session 14) |
| `hardware/lot-01/firmware/src/ota.h` | Update rules and signature check on the device, 30 host checks (Session 14) |
| `hardware/lot-01/firmware/src/copy_queue.h` | Copy presses that wait for Wi-Fi, 33 host checks (Session 15) |
| `hardware/lot-01/firmware/src/camera.cpp` · `hm01b0.h` · `qr_pair.h` | Camera capture, settings, lens correction and code reading (Session 16) |
| `hardware/lot-01/firmware/src/motion.h` | Double tap and face-down, 21 host checks (Session 18) |
| `hardware/lot-01/tests/qr_camera.test.mjs` · `camera_sim.h` | The site's pairing code seen through a simulated camera, 20 checks (Session 16) |
| `hardware/lot-01/firmware/font/extra.txt` · `tools/gen_font.py` · `tools/note_picture.sh` | Our own letters for the screen, and a tool that draws any note as the screen shows it (Session 17) |
| `hardware/lot-01/tests/connector.e2e.test.mjs` | Whole simulated days of a device against the real site routes (Session 14) |
| `.github/workflows/lot01-hardware.yml` | CI: firmware compile (PlatformIO) + all host checks on every push to `hardware/lot-01/**` |

## How the 19 brief items map to the documents

| # | Brief item | Where it is answered |
|---|-----------|----------------------|
| 1 | PCBWay | 03 §5 (PCB and assembly order), 06 §6 (CNC stainless), 08 |
| 2 | Pager-like notification from the site | 05 `/pull`; 04 wake cycle; haptic in 03 |
| 3 | Two-part stainless body | 06 |
| 4 | 40 × 40 × 5 mm flat silver square | 06 §1: fits on nominal dimensions in CAD, 0.30 mm spare above the cell |
| 5 | Camera | 03 (HM01B0, 8-bit DVP, Rev A pins); 04 §5f (pairing by camera), 04 §6 (photo to Log); 05 §7 (QR on the site) |
| 6 | LOT API connector | 05, plus `device-api.ts` |
| 7 | PDF manuals | `pdf/`, `build-pdfs.sh` |
| 8 | Compress the information in each session | `00-STATE-CAPSULE.md`; 05 §4 (compact payloads); `sessions/` digests |
| 9 | Firmware documents | 04 |
| 10 | Software to connect with firmware | `lotctl.py`, Settings → Devices (05 §7), 05 |
| 11 | Separate documents | This index |
| 12 | Charger | 07 |
| 13 | 100-unit run | 08, plus 02 quantities |
| 14 | Weather sensor | BME688 (T / RH / pressure / gas) |
| 15 | AI-grade off-the-shelf sensors | BME688 (BSEC AI), LIS2DUX12 (on-chip ML core), HM01B0 (always-on vision) |
| 16 | Copy button sends to the Log tab | 05 `/copy` → `device_copy` log event |
| 17 | One side polished stainless | 06 (back shell, mirror Ra ≤ 0.05 µm) |
| 18 | Other side: camera, screen, button | 06 (front plate) |
| 19 | Wireless charger | 07 (NFC wireless charging dock) |
