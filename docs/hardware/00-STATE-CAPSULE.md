# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2027-01-02, Session 18 · **Phase:** P0 Definition, overrun since 31 December (Q4, Q8) · **Canonical line:** S02 `gd8maa` → S03 `o50qlv` → S04 `vh62z2` → S05 `h4wtf2` → S06 `v9y37t` → S07 `p25juh` → S08 `sxex0u` → S09 `pfdnh7` → S10 `lvyqwd` → S11 `vubkro` → S12 `ita6m0` → S13 `z07a69` → S14 `x2hso5` → S15 `ndhc40` → S16 `myw2ve` → S17 `wawqv5` → **S18 `claude/brave-lamport-ytd2jd`**

This page is the compressed state of the whole project. Each session starts by reading it and ends by rewriting it.
It replaces re-reading every document.

## 1. The device in brief

```
LOT-01 · 40×40×5 mm · two-part 316L stainless · 100-unit run (110 built)
BACK  : mirror-polished steel, no openings
FACE  : bead-blasted steel plate; 36.6×28.4 mm glass over the Sharp LS013B7DH03 128² memory LCD (on its side);
        steel strip below with the COPY key (steel cap on a metal dome) and the HM01B0 camera
CORE  : ESP32-S3-PICO-1 · BME688 weather + AI gas · LIS2DUX12 ML-core accel · BQ25120A · RV-3028 RTC
POWER : ≈50 mAh 2 mm Li-Po, charged at 40 mA (S11) · TPS62840 3V3 (Rev A) · NFC wireless charging through the glass (PTX30W) on a LOT Dock (PTX130W)
SHIP  : leaves the factory in BQ25120A ship mode (< 1 µA; possible since the S09 and S10 wiring fixes); first dock wakes it
LINK  : Wi-Fi poll every 15 min → /api/device/v1/pull → buzz + show note ("Coffee time!")
KEY   : Snaptron GX04200 dome (candidate) on a 12.2 mm PCB tongue; shim chosen at assembly
BUZZ  : 8 mm LRA VG0832012, 1.70 V RMS set by the firmware (its maximum is 1.85 V) (S13)
TAP   : two taps = check for a note now; on its face = no buzz, except urgent notes and on the dock (S18)
QUIET : 22:00 to 06:30 the site sends nothing of its own; notes from the owner still arrive (S14)
UPDATE: signed firmware from the site, on the dock only, with automatic way back (S14; off until the release key exists, Q17)
COPY  : press → stored on the device, one buzz → /api/device/v1/copy, now or when Wi-Fi is back → Log tab "COPY: …" at the time of the press (S15)
PAIR  : Settings → Devices → code on screen, camera about 8 cm away, stored only after the Wi-Fi in it worked (S16) · or lotctl over USB
TEXT  : English, Russian, Ukrainian, most European languages; emoji left out (S17)
COST  : ≈$135 device + ≈$28 dock · run ≈$42–52k with certification
```

## 2. How sessions carry over

The routine ran 20 times (2026-11-25 → 2026-12-15) on separate unmerged branches, each restarting the design.
Session 02 consolidated them and made one line canonical. **Each new session starts from the newest branch in that
line** and does not start a new design:

```bash
git fetch origin '+refs/heads/claude/*:refs/remotes/origin/claude/*'
git for-each-ref --sort=-committerdate refs/remotes/origin/claude --format='%(committerdate:short) %(refname:short) %(subject)' \
  | grep 'LOT-01 S' | head -1          # newest canonical session → git merge --ff-only it
```

On 2026-12-19 one run missed this and started a parallel design (`claude/brave-lamport-ac19ea`, "HW-01 LOT Pager").
Session 05 continued from S04 and left that branch alone. The permanent fix is Q8: merge this line into `master`, so
every new run starts with this capsule in its checkout.

## 3. Status board

| Area | State | Evidence |
|------|-------|----------|
| Docs 01–10 + PDFs | ✅ all current as of S18 | `docs/hardware/`, `pdf/` |
| Server connector v1 | ✅ **S14**: repeating notes fixed (96 buzzes a day in a dry room), quiet hours, no lost notes. **S15**: repeated Copy presses logged once, at the time they were made. 7 unit + 20 end-to-end checks in CI | `device-api.ts`, `tests/connector.e2e.test.mjs` |
| **FW-06 firmware updates** | 🟡 **S14**: site, device and signing tool done, 30 checks. Off until Q17. Not run on hardware | 04 §5d, 05 §8 |
| Log tab `COPY:` | ✅ | `Logs.tsx`, `api.ts` |
| Settings → Devices | ✅ S03 code. Not yet seen in a browser against a live DB | `DevicesSettings.tsx` |
| QR pairing format | ✅ S03, JS + C++ vectors, in CI | `pair_payload.h`, `tests/` |
| **FW-07 pairing by camera** | 🟡 **S16**: done in code; 100 % in simulation from 6 to 10 cm. The site's old code was unreadable on dark themes. Lens figures are assumed; not run on hardware | 04 §5f, `tests/qr_camera.test.mjs` |
| Rev A pin map | ✅ S03/S04 | `pcb/rev-a-pinmap.csv` |
| Rev A netlist + ERC | ✅ **S13**: 63 parts, 57 nets, 0 errors, 4 open warnings. Every IC except U5 and U1 read pin by pin: 6 faults fixed in S11, 5 in S12, 2 in S13 (03 §12 to §14). **S15**: Copy key moved from GPIO 0 to GPIO 7 (03 §15). **No spare GPIO left** | `tools/gen_netlist.py` |
| KiCad symbol library | ✅ S11: 18 symbols / 152 pins, opened by `kicad-cli` 8.0 in CI | `pcb/lib/lot01.kicad_sym` |
| **Footprints** | 🟡 **S11**: 11 ✅ · 6 ⬜ · 2 🔴 Q6. **9 parts still have no pads; this blocks routing.** The screen connector is chosen (Hirose FH34SRJ, S13). U1, SW1, ANT1 and DS1 need vendor drawings the sandbox cannot open (Q14) | `pcb/lib/LOT01.pretty/`, `footprint-status.md` |
| **Firmware 0.1.10** | ✅ **S18 compile green** (985 KB, 31 % of a slot; also with updates enabled). S18: double tap, face-down. S17: Russian letters, time kept in the RV-3028. S16: pairing by camera. S15: Copy presses survive no Wi-Fi. Not yet run on hardware | CI run 53302350277 |
| **FW-09 motion sensor** | 🟡 **S18**: done in code, 21 host tests. Tap values are ST's, not tuned for a steel body; not run on hardware | `src/motion.h`, 04 §5i |
| **FW-04 charger** | ✅ **S06**: charge state, dock detect, VBMON mV/%, ship mode + `ship` command; S11 camera supply; 23 host tests | `src/bq25120a.h` |
| **FW-14 partition table** | ✅ **S05** 2 × 3 MB OTA + 1.88 MB LittleFS, size gate 85 % | `partitions_lot01.csv`, `check_partitions.py` |
| **FW-03 RTC → LCD VCOM** | ✅ **S05** 7 host tests; register map to confirm on EVK (FW-15) | `src/rv3028.h` |
| Host tool `lotctl` | ✅ | `tools/lotctl.py` |
| **Component placement** | ✅ **S13**: all 63 parts fit, 61 % of the free area. Four sizes are assumed (camera connector, wire pads) | `pcb/placement.csv`, `mech/placement-report.md` |
| **KiCad project** | ✅ **S10**: schematic + board with parts and nets. KiCad: 0 electrical findings, 55 nets equal the netlist, 0 rule violations | `pcb/lot-01-rev-a.kicad_pro`, `tools/check_kicad.py` |
| Routing | ⬜ after the 9 footprints; 111 connections listed so far | — |
| **Enclosure CAD (STEP)** | ✅ **S08 Rev M2**: 15 parts, 0 clashes; camera relief added. Flex cables and NFC loop not modelled | `hardware/lot-01/mech/`, doc 06 |
| **Tolerance stack** | 🟡 **S08**: all gaps pass by RSS; cell and key miss in the worst case. Most part tolerances assumed | `mech/tolerance-report.md` |
| **Body drawing (PCBWay)** | ✅ **S08**: 3 sheets, for quote and DFM only | `mech/drawing/LOT01-body-drawing.pdf` |
| **Bench test plan** | ✅ **S13**: one sheet, pass limits, wiring for the dev kit. Results column empty until parts arrive | doc 10 |
| **PCB outline** | ✅ **S08**: generated from the CAD, LCD flex notch cut in S10 (provisional) | `pcb/lot-01-rev-a-outline.kicad_pcb` |
| ECO from CAD | ✅ S08: SW1 dome in netlist, symbol, BOM; LCD rotation (1 or 3 open, FW-16) | doc 03 §7 |
| Brand alignment | ⬜ blocked: lot-systems.com domains refused by the network settings (18th session) | — |

## 4. Open decisions for Vadik

| ID | Question | Recommendation |
|----|----------|----------------|
| Q1 | Certification: PICO-1 (5.0 mm, full FCC test ≈$10–20k) or pre-certified MINI-1 (≈5.2 mm)? | PICO-1 for the 5 mm brief; budget the test |
| Q2 | Charging: NFC through the glass face, or Qi through the face? | NFC (PTX30W) |
| Q3 | Poll every 15 min (≈6 days battery) or 5 min (≈2 days)? | 15 min; 60 s while notes are queued |
| **Q4** | Approve the dev-kit order: 02 §A, **corrected in S13, motion sensor board added in S18**. Kit 1 ≈ $111 (+ $100 power meter if not owned), kit 2 ≈ $145 | Yes, kit 1 now. **If the old list was already ordered:** the BME688 board, battery and power meter still fit; the XIAO and screen #3502 do not |
| Q5 | Allow `lot-systems.com`, `brand.lot-systems.com`, `institute.lot-systems.com` in this routine's network settings | Yes: unblocks the brand pass. (PlatformIO no longer needed: CI compiles) |
| Q6 | Request the Renesas PTX30W datasheet / EVK (pinout + I²C address are placeholders in the netlist) | Yes, with the Q4 order |
| Q7 | Accept Rev A power change: add TPS62840 for 3V3 (+$1.30/unit) | Yes: the BQ25120A 300 mA buck cannot carry the ≈505 mA Wi-Fi peak |
| Q8 | Open a PR to merge this line (now `claude/brave-lamport-ytd2jd`) into `master` | Yes: stops runs forking (one did on 12-19). Touches server routes + Settings UI, so review first |
| Q9 | (S06) Allow `*.blob.core.windows.net` (GitHub artifact downloads) in this routine's network settings | Optional: today CI prints generated files as base64 in the log instead |
| **Q11** | (S07) Approve the new face: glass on top, a steel strip below with the key in the centre, camera on the right and 2 visible M1 screws ([picture](../../hardware/lot-01/mech/img/face.png)). Includes the dome switch in place of the KMR2 | Yes: the earlier layout does not fit in 40 mm. Alternative without screws: laser-welded seam, not serviceable |
| **Q12** | (S08) Send the body files to PCBWay for a quote and a DFM review: 3 STEP files + the drawing, 10 sets then 110 | Yes: free, and it answers the open points (0.45 mm ledge, 0.40 mm wall, polish price). It does not commit to an order |
| **Q13** | (S09) The PTX30W has its own battery charger (5–250 mA). Drop the BQ25120A in Rev B? | Decide with the PTX30W datasheet (Q6). It would save about $2 and several parts, but the camera rail, battery reading and ship mode need new homes |
| **Q14** | (S10) Let this routine read vendor drawings: allow `www.ti.com`, `www.st.com`, `www.espressif.com`, `www.johansontechnology.com`, `www.snaptron.com`, `www.sharpsde.com` in the network settings, or put the PDFs in `docs/hardware/datasheets/` | Yes: 4 of the 9 missing footprints (U1, SW1, ANT1, DS1: add `www.hirose.com`) need only the drawing in a public datasheet. It also lets a session check the charger values at the source |
| **Q15** | (S11) Charge at 40 mA (full in roughly 100 min) instead of the 60 mA the dock document assumed | Yes: stays below 1C for every cell on the buying list. Raise it only if the chosen cell's data sheet allows it |
| **Q16** | (S12) The screen may be going out of production: Mouser says obsolete, DigiKey says active. Ask Sharp or DigiKey in writing, and buy 120 screens (≈ $1.6k) if it is ending? | Ask now; it costs nothing. Decide on the purchase when they answer. The whole face is built around this screen |
| **Q17** | (S14) Make the release key: one command on your own computer (05 §8), then commit the public half | Yes, before any unit is flashed that will leave your hands. A unit built without it can only be updated by opening it |
| **Q18** | (S14) Quiet hours 22:00 to 06:30, and AI notes at most once an hour in between (22 buzzes on a normal day: 6 fixed notes, 16 AI). Right for a calm device? | Keep the quiet hours. Reduce AI notes to one every 3 hours: about 11 buzzes a day |
| **Q19** | (S16) A paired unit needs a cable when the Wi-Fi password changes. Allow it to look for a new code when Copy is held for 10 seconds **while on the dock**? It would accept only codes of the same account | Yes. Only someone holding the unit and its dock can start it |
| **Q20** | (S17) The notes LOT writes itself are always in English. Add a language choice per account, now that the screen can show Russian? | Yes, if any of the first 100 owners reads Russian more easily. The fixed notes are 11 short lines to translate |

Closed: Q10 (S09): L1 is 2.2 µH, from TI's operating range of 1.5–2.9 µH.

## 5. Next session (19)

1. If Q14 is answered: open the BQ25120A, LS013B7DH03, HM01B0-MNA-01, TPS62840 and FH34 PDFs, confirm 03 §12 to §14, then draw U1, SW1, ANT1, DS1.
   In the HM01B0 one also read the lens angle, focus distance and distortion, and put them into `tests/camera_sim.h` and `VIEWS` in `qr_pair.h`.
2. If kit 1 has arrived: help fill in doc 10, then fix `LCD_ROTATION`, the screen connector's pin-1 end and the notch.
3. If Q18 is answered: change the AI note interval (`AI_CACHE_MS` and the hourly note id in `device-api.ts`, change both).
4. If Q19 is answered: FW-22 (change Wi-Fi without a cable). `pairWindow()` in `main.cpp` does most of it already.
5. If none: **no new features** (risk R31). Useful instead: a script that runs doc 10 over USB and fills in its results column, and a
   second look at the Wi-Fi code path with a simulated site. FW-08 (long press = photo to the Log) stays next on the feature list.
   If Q20 is answered: note language in `ruleMessage` and the AI prompt in `device-api.ts`.
6. Brand pass when the brand site is reachable (Q5).

**Testing the site side:** `connector.e2e.test.mjs --day` prints every note a simulated device shows in a day. Use it for any change to
the note rules. It found in one run what thirteen sessions of reading did not.

**Do not search again (S11 to S13, no result):** TPS62840 resistor for 3.2 V · HM01B0-MNA-01 pins 10 to 18 · Sharp cable drawing ·
FH34 land pattern. They are drawings or tables that search extracts do not carry. KiCad 10 has none of the 9 missing footprints either.

**Reading datasheets:** WebSearch with `mode: extended` returns real pin table text; `standard` mostly does not (S11). Ask for a few pins at
a time and quote the pin description. It cannot read drawings, so pad sizes still need the PDF.

**Reading register maps (S18):** ST's driver is on crates.io, which is reachable: `curl https://index.crates.io/li/s2/lis2dux12-rs` lists the
versions, `https://static.crates.io/crates/<name>/<name>-<version>.crate` is the source. Try the same for other chips before asking for a PDF.

**Local KiCad:** Docker works in this sandbox (S10): `dockerd &`, then `docker pull kicad/kicad:8.0`. The command to run is at the
top of `tools/check_kicad.py`. No need to wait for CI.

**Git note:** do not fetch all branches with `--filter=tree:0` in the clone you push from. The push then downloads history tree
by tree and hangs. Fetch only the canonical branch: `git fetch origin <branch>`.
