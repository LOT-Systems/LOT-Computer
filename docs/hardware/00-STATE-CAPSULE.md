# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2026-12-26, Session 11 · **Phase:** P0 Definition · **Canonical line:** S02 `gd8maa` → S03 `o50qlv` → S04 `vh62z2` → S05 `h4wtf2` → S06 `v9y37t` → S07 `p25juh` → S08 `sxex0u` → S09 `pfdnh7` → S10 `lvyqwd` → **S11 `claude/brave-lamport-vubkro`**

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
COPY  : press → /api/device/v1/copy → Log tab entry "COPY: …"
PAIR  : Settings → Devices → token once → QR (camera) or lotctl over USB
COST  : ≈$134 device + ≈$28 dock · run ≈$42–52k with certification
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
| Docs 01–09 + PDFs | ✅ v1, updated S06 (00, 01, 04, 08, 09) | `docs/hardware/`, `pdf/` |
| Server connector v1 | ✅ 7 unit checks, in CI | `src/server/routes/device-api.ts` |
| Log tab `COPY:` | ✅ | `Logs.tsx`, `api.ts` |
| Settings → Devices | ✅ S03 code. Not yet seen in a browser against a live DB | `DevicesSettings.tsx` |
| QR pairing format | ✅ S03, JS + C++ vectors, in CI | `pair_payload.h`, `tests/` |
| Rev A pin map | ✅ S03/S04 | `pcb/rev-a-pinmap.csv` |
| Rev A netlist + ERC | ✅ **S11**: 59 parts, 55 nets, 0 errors, 3 open warnings. Six faults fixed, one a battery safety fault: 200 mA charge current (03 §12) | `tools/gen_netlist.py` |
| KiCad symbol library | ✅ S11: 18 symbols / 152 pins, opened by `kicad-cli` 8.0 in CI | `pcb/lib/lot01.kicad_sym` |
| **Footprints** | 🟡 **S11**: 11 ✅ · 6 ⬜ · 2 🔴 Q6. **9 parts still have no pads; this blocks routing.** U1, SW1 and ANT1 need vendor drawings the sandbox cannot open (Q14) | `pcb/lib/LOT01.pretty/`, `footprint-status.md` |
| **Firmware 0.1.3** | ✅ **S08 compile green**: DISP held on in sleep, 6 held pins, whole-word notes, rotation. Not yet run on hardware | CI run 51343156765 |
| **FW-04 charger** | ✅ **S06**: charge state, dock detect, VBMON mV/%, ship mode + `ship` command; S11 camera supply; 23 host tests | `src/bq25120a.h` |
| **FW-14 partition table** | ✅ **S05** 2 × 3 MB OTA + 1.88 MB LittleFS, size gate 85 % | `partitions_lot01.csv`, `check_partitions.py` |
| **FW-03 RTC → LCD VCOM** | ✅ **S05** 7 host tests; register map to confirm on EVK (FW-15) | `src/rv3028.h` |
| Host tool `lotctl` | ✅ | `tools/lotctl.py` |
| **Component placement** | ✅ **S11**: all 59 parts fit, 60 % of the free area, with real footprint sizes. Five sizes are assumed (LCD and camera connectors, wire pads) | `pcb/placement.csv`, `mech/placement-report.md` |
| **KiCad project** | ✅ **S10**: schematic + board with parts and nets. KiCad: 0 electrical findings, 53 nets equal the netlist, 0 rule violations | `pcb/lot-01-rev-a.kicad_pro`, `tools/check_kicad.py` |
| Routing | ⬜ after the 9 footprints; 106 connections listed so far | — |
| **Enclosure CAD (STEP)** | ✅ **S08 Rev M2**: 15 parts, 0 clashes; camera relief added. Flex cables and NFC loop not modelled | `hardware/lot-01/mech/`, doc 06 |
| **Tolerance stack** | 🟡 **S08**: all gaps pass by RSS; cell and key miss in the worst case. Most part tolerances assumed | `mech/tolerance-report.md` |
| **Body drawing (PCBWay)** | ✅ **S08**: 3 sheets, for quote and DFM only | `mech/drawing/LOT01-body-drawing.pdf` |
| **PCB outline** | ✅ **S08**: generated from the CAD, LCD flex notch cut in S10 (provisional) | `pcb/lot-01-rev-a-outline.kicad_pcb` |
| ECO from CAD | ✅ S08: SW1 dome in netlist, symbol, BOM; LCD rotation (1 or 3 open, FW-16) | doc 03 §7 |
| Brand alignment | ⬜ blocked: lot-systems.com domains refused by the network settings (11th session) | — |

## 4. Open decisions for Vadik

| ID | Question | Recommendation |
|----|----------|----------------|
| Q1 | Certification: PICO-1 (5.0 mm, full FCC test ≈$10–20k) or pre-certified MINI-1 (≈5.2 mm)? | PICO-1 for the 5 mm brief; budget the test |
| Q2 | Charging: NFC through the glass face, or Qi through the face? | NFC (PTX30W) |
| Q3 | Poll every 15 min (≈6 days battery) or 5 min (≈2 days)? | 15 min; 60 s while notes are queued |
| Q4 | Approve the dev-kit order (02 §A, ≈$120) | Yes, so P1 starts in January 2027 |
| Q5 | Allow `lot-systems.com`, `brand.lot-systems.com`, `institute.lot-systems.com` in this routine's network settings | Yes: unblocks the brand pass. (PlatformIO no longer needed: CI compiles) |
| Q6 | Request the Renesas PTX30W datasheet / EVK (pinout + I²C address are placeholders in the netlist) | Yes, with the Q4 order |
| Q7 | Accept Rev A power change: add TPS62840 for 3V3 (+$1.30/unit) | Yes: the BQ25120A 300 mA buck cannot carry the ≈505 mA Wi-Fi peak |
| Q8 | Open a PR to merge this line (now `claude/brave-lamport-vubkro`) into `master` | Yes: stops runs forking (one did on 12-19). Touches server routes + Settings UI, so review first |
| Q9 | (S06) Allow `*.blob.core.windows.net` (GitHub artifact downloads) in this routine's network settings | Optional: today CI prints generated files as base64 in the log instead |
| **Q11** | (S07) Approve the new face: glass on top, a steel strip below with the key in the centre, camera on the right and 2 visible M1 screws ([picture](../../hardware/lot-01/mech/img/face.png)). Includes the dome switch in place of the KMR2 | Yes: the earlier layout does not fit in 40 mm. Alternative without screws: laser-welded seam, not serviceable |
| **Q12** | (S08) Send the body files to PCBWay for a quote and a DFM review: 3 STEP files + the drawing, 10 sets then 110 | Yes: free, and it answers the open points (0.45 mm ledge, 0.40 mm wall, polish price). It does not commit to an order |
| **Q13** | (S09) The PTX30W has its own battery charger (5–250 mA). Drop the BQ25120A in Rev B? | Decide with the PTX30W datasheet (Q6). It would save about $2 and several parts, but the camera rail, battery reading and ship mode need new homes |
| **Q14** | (S10) Let this routine read vendor drawings: allow `www.ti.com`, `www.st.com`, `www.espressif.com`, `www.johansontechnology.com`, `www.snaptron.com`, `www.sharpsde.com` in the network settings, or put the PDFs in `docs/hardware/datasheets/` | Yes: 3 of the 9 missing footprints (U1, SW1, ANT1) need only the drawing in a public datasheet. It also lets a session check the charger values at the source |
| **Q15** | (S11) Charge at 40 mA (full in roughly 100 min) instead of the 60 mA the dock document assumed | Yes: stays below 1C for every cell on the buying list. Raise it only if the chosen cell's data sheet allows it |

Closed: Q10 (S09): L1 is 2.2 µH, from TI's operating range of 1.5–2.9 µH.

## 5. Next session (12)

1. If Q14 is answered: open the BQ25120A pin table and confirm 03 §12, then draw U1, SW1, ANT1 and rebuild the board.
2. If not: check the remaining parts pin by pin the same way (U2, U6, U7, DS1, CAM1). The U4 check found six faults.
3. Choose the LCD and camera connectors, then fix DS1, CAM1 and the notch. KiCad 8 has a 1.2 mm high 10-pin candidate (Molex 54548-1071):
   check its 1.2 mm against the 1.00 mm assumed, and its width against the space beside the cell.
4. Fix the camera IO supply (03 §12, risk R18).
5. Brand pass when the brand site is reachable (Q5).

**Reading datasheets:** WebSearch with `mode: extended` returns real pin table text; `standard` mostly does not (S11). Ask for a few pins at
a time and quote the pin description. It cannot read drawings, so pad sizes still need the PDF.

**Local KiCad:** Docker works in this sandbox (S10): `dockerd &`, then `docker pull kicad/kicad:8.0`. The command to run is at the
top of `tools/check_kicad.py`. No need to wait for CI.

**Git note:** do not fetch all branches with `--filter=tree:0` in the clone you push from. The push then downloads history tree
by tree and hangs. Fetch only the canonical branch: `git fetch origin <branch>`.
