# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2026-12-18, Session 04 · **Phase:** P0 Definition · **Canonical line:** S02 `gd8maa` → S03 `o50qlv` → **S04 `claude/brave-lamport-vh62z2`**

This page is the compressed state of the whole project. Each session starts by reading it and ends by rewriting it.
It replaces re-reading every document.

## 1. The device in eight lines

```
LOT-01 · 40×40×5 mm · two-part 316L stainless · 100-unit run (110 built)
BACK  : mirror-polished steel, no openings
FACE  : bead-blasted steel plate + 0.55 mm glass window → Sharp LS013B7DH03 128² memory LCD,
        HM01B0 camera, COPY key (steel cap)
CORE  : ESP32-S3-PICO-1 · BME688 weather + AI gas · LIS2DUX12 ML-core accel · BQ25120A · RV-3028 RTC
POWER : ≈50 mAh 2 mm Li-Po · TPS62840 3V3 (Rev A) · NFC wireless charging through the glass (PTX30W) on a LOT Dock (PTX130W)
LINK  : Wi-Fi poll every 15 min → /api/device/v1/pull → buzz + show note ("Coffee time!")
COPY  : press → /api/device/v1/copy → Log tab entry "COPY: …"
PAIR  : Settings → Devices → token once → QR (camera) or lotctl over USB
COST  : ≈$134 device + ≈$28 dock · run ≈$42–52k with certification
```

## 2. How sessions carry over

The routine ran 20 times (2026-11-25 → 2026-12-15) on separate unmerged branches, each restarting the design.
Session 02 consolidated them and made one line canonical. **Each new session starts from the newest branch in that
line** (`git log --all --format='%ad %h %s' --date=short | grep 'hardware: LOT-01 S' | sort -r | head -1`, then
`git branch -r --contains <sha>`) and does not start a new design. Session 04 reset its branch onto Session 03.

## 3. Status board

| Area | State | Evidence |
|------|-------|----------|
| Docs 01–09 + PDFs | ✅ v1, updated S04 (01, 02, 03, 04) | `docs/hardware/`, `pdf/` |
| Server connector v1 | ✅ 7 unit checks, also in CI | `src/server/routes/device-api.ts` |
| Log tab `COPY:` | ✅ | `Logs.tsx`, `api.ts` |
| Settings → Devices | ✅ S03 code. Not yet seen in a browser against a live DB | `DevicesSettings.tsx` |
| QR pairing format | ✅ S03, JS + C++ vectors, in CI | `pair_payload.h`, `tests/` |
| Rev A pin map | ✅ S03; refdes aligned with BOM in S04 | `pcb/rev-a-pinmap.csv` |
| **Rev A netlist + ERC** | ✅ **S04**: 54 parts, 56 nets, 0 errors, 4 open warnings | `tools/gen_netlist.py`, `pcb/lot-01-rev-a.net` |
| **Firmware 0.1** | ✅ **S04: first compile green in CI** (RAM 14.2 %, flash 27.9 %). Not yet run on hardware | `.github/workflows/lot01-hardware.yml` |
| Host tool `lotctl` | ✅ | `tools/lotctl.py` |
| KiCad schematic capture + layout | ⬜ next (netlist is the input) | — |
| Enclosure CAD (STEP) | ⬜ | — |
| Brand alignment | ⬜ blocked: lot-systems.com domains still refused by the network settings (4th session) | — |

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

## 5. Next session (05)

1. FW-14: 8 MB partition table with two OTA slots; check the CI size report.
2. KiCad 8 symbols/footprints for the custom parts (PICO-1 LGA56, LS013B7DH03 FPC, HM01B0 module, PTX30W) and
   schematic capture driven by `lot-01-rev-a.net`.
3. Firmware: FW-03 RV-3028 CLKOUT 1 Hz (now wired through D1 in the netlist).
4. Brand pass when the brand site is reachable.
