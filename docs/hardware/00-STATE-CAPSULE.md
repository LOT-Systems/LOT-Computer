# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2026-12-22, Session 07 · **Phase:** P0 Definition · **Canonical line:** S02 `gd8maa` → S03 `o50qlv` → S04 `vh62z2` → S05 `h4wtf2` → S06 `v9y37t` → **S07 `claude/brave-lamport-p25juh`**

This page is the compressed state of the whole project. Each session starts by reading it and ends by rewriting it.
It replaces re-reading every document.

## 1. The device in eight lines

```
LOT-01 · 40×40×5 mm · two-part 316L stainless · 100-unit run (110 built)
BACK  : mirror-polished steel, no openings
FACE  : bead-blasted steel plate; 36.6×28.4 mm glass over the Sharp LS013B7DH03 128² memory LCD (on its side);
        steel strip below with the COPY key (steel cap on a metal dome) and the HM01B0 camera
CORE  : ESP32-S3-PICO-1 · BME688 weather + AI gas · LIS2DUX12 ML-core accel · BQ25120A · RV-3028 RTC
POWER : ≈50 mAh 2 mm Li-Po · TPS62840 3V3 (Rev A) · NFC wireless charging through the glass (PTX30W) on a LOT Dock (PTX130W)
SHIP  : leaves the factory in BQ25120A ship mode (< 1 µA); first dock wakes it (FW-04, S06)
LINK  : Wi-Fi poll every 15 min → /api/device/v1/pull → buzz + show note ("Coffee time!")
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
| Rev A netlist + ERC | ✅ S04: 54 parts, 56 nets, 0 errors, 4 open warnings | `tools/gen_netlist.py` |
| KiCad symbol library | ✅ S05: 19 symbols / 150 pins, opened by `kicad-cli` 8.0 in CI | `pcb/lib/lot01.kicad_sym` |
| **Footprints** | 🟡 **S07: 6 ✅ + 1 ⚠️** (SW1 KMR2 is too tall for the body; R/C + 6 built from KiCad 8 stock, pads = logical pins, checked vs symbols, opened by `kicad-cli`) · 9 vendor · 2 🔴 Q6 | `pcb/lib/LOT01.pretty/`, `tools/build_footprints.py` |
| **Firmware 0.1.2** | ✅ **S06 compile green** (+ FW-04). Not yet run on hardware | CI run 50810181434 |
| **FW-04 charger** | ✅ **S06**: charge state, dock detect, VBMON mV/%, ship mode + `ship` command; 19 host tests | `src/bq25120a.h` |
| **FW-14 partition table** | ✅ **S05** 2 × 3 MB OTA + 1.88 MB LittleFS, size gate 85 % | `partitions_lot01.csv`, `check_partitions.py` |
| **FW-03 RTC → LCD VCOM** | ✅ **S05** 7 host tests; register map to confirm on EVK (FW-15) | `src/rv3028.h` |
| Host tool `lotctl` | ✅ | `tools/lotctl.py` |
| Schematic capture + layout | ⬜ next, needs footprints | — |
| **Enclosure CAD (STEP)** | ✅ **S07 Rev M1**: 15 parts, 0 clashes on nominal dimensions; fit check + 5 negative tests in CI. Flex cables, NFC loop, tolerances not covered | `hardware/lot-01/mech/`, doc 06 |
| ECO from CAD | ⬜ SW1 KMR2 → dome (netlist, symbol, footprint), LCD image rotation in firmware | doc 06 §2 |
| Brand alignment | ⬜ blocked: lot-systems.com domains refused by the network settings (7th session) | — |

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
| Q8 | Open a PR to merge this line (now `claude/brave-lamport-p25juh`) into `master` | Yes: stops runs forking (one did on 12-19). Touches server routes + Settings UI, so review first |
| Q9 | (S06) Allow `*.blob.core.windows.net` (GitHub artifact downloads) in this routine's network settings | Optional: today CI prints generated files as base64 in the log instead |
| Q10 | (S06) Inductors: L1 (TPS62840) is 0.47 µH in the netlist; TI's reference design uses a 2.2 µH-class part. Confirm with the datasheet before the dev-kit order | Check during Q4; footprint (DFE201610P) fits either value |
| **Q11** | (S07) Approve the new face: glass on top, a steel strip below with the key in the centre, camera on the right and 2 visible M1 screws ([picture](../../hardware/lot-01/mech/img/face.png)). Includes the dome switch in place of the KMR2 | Yes: the earlier layout does not fit in 40 mm. Alternative without screws: laser-welded seam, not serviceable |

## 5. Next session (08)

1. Apply the CAD changes to the electronics: SW1 becomes a Ø5 mm dome contact in netlist, symbol and footprint list;
   `lcd.setRotation()` in firmware (direction depends on the LCD flex exit side).
2. PCB outline as KiCad `Edge.Cuts` generated from `mech/enclosure.py`, so the board and the body cannot disagree.
3. Generated schematic (`lot-01-rev-a.kicad_sch`) from netlist + symbols; `kicad-cli sch erc` in CI.
4. 2D drawing of H1/H2/H3 with tolerances for the PCBWay quote; worst-case tolerance stack.
5. Vendor footprints U1, U6, U8. FW-09 tap wake needs the ST register map (st.com is not readable from the sandbox).
6. Brand pass when the brand site is reachable (Q5).
