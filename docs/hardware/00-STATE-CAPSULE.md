# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2026-12-17, Session 03 · **Phase:** P0 Definition · **Canonical line:** Session 02 `claude/brave-lamport-gd8maa` → Session 03 `claude/brave-lamport-o50qlv`

This page is the compressed state of the whole project. Each session starts by reading it and ends by rewriting it.
It replaces re-reading every document.

## 1. The device in eight lines

```
LOT-01 · 40×40×5 mm · two-part 316L stainless · 100-unit run (110 built)
BACK  : mirror-polished steel, no openings
FACE  : bead-blasted steel plate + 0.55 mm glass window → Sharp LS013B7DH03 128² memory LCD,
        HM01B0 camera, COPY key (steel cap)
CORE  : ESP32-S3-PICO-1 · BME688 weather + AI gas · LIS2DUX12 ML-core accel · BQ25120A · RV-3028 RTC
POWER : ≈50 mAh 2 mm Li-Po · NFC wireless charging through the glass (PTX30W) on a LOT Dock (PTX130W)
LINK  : Wi-Fi poll every 15 min → /api/device/v1/pull → buzz + show note ("Coffee time!")
COPY  : press → /api/device/v1/copy → Log tab entry "COPY: …"
PAIR  : Settings → Devices → token once → QR (camera) or lotctl over USB
COST  : ≈$133 device + ≈$28 dock · run ≈$42–52k with certification
```

## 2. How sessions carry over

The routine ran 20 times (2026-11-25 → 2026-12-15) on separate unmerged branches, each restarting the design.
Session 02 consolidated them (ESP32-S3 in 20/20 runs, Sharp memory LCD in 19/20) and made one line canonical.
**Each new session starts from the newest branch in that line** (`git for-each-ref --sort=-committerdate
refs/remotes/origin/claude/brave-lamport-*`, take the newest whose last commit starts with `hardware: LOT-01 Session`)
and does not start a new design.

## 3. Status board

| Area | State | Evidence |
|------|-------|----------|
| Docs 01–09 + PDFs | ✅ v1, updated S03 (03, 04, 05, 09, 01) | `docs/hardware/`, `pdf/` |
| Server connector v1 | ✅ type-checks, 7 unit checks | `src/server/routes/device-api.ts` |
| Log tab `COPY:` | ✅ | `Logs.tsx`, `api.ts` |
| **Settings → Devices** | ✅ **S03**: pair, one-time token, QR, "Coffee time!" test, unpair. Client build green. Not yet seen in a browser against a live DB | `DevicesSettings.tsx` |
| **QR pairing format** | ✅ **S03**: `LOT1;T:…;S:…;P:…;` — browser builder and firmware parser pass the same vectors | `pair_payload.h`, `tests/` |
| **Rev A pin map** | ✅ **S03**: 3 Rev 0 errors fixed, checker gates changes | `pcb/rev-a-pinmap.csv`, `check_pinmap.py` |
| Firmware 0.1 + CA pinning + VBMON + /CD | 🟡 written, **never compiled** (PlatformIO registry blocked) | `hardware/lot-01/firmware/` |
| Host tool `lotctl` | ✅ | `tools/lotctl.py` |
| Schematic (KiCad) | ⬜ next | — |
| Enclosure CAD (STEP) | ⬜ | — |
| Brand alignment | ⬜ blocked: lot-systems.com domains not allowed by the network settings (3rd session in a row) | — |

## 4. Open decisions for Vadik

| ID | Question | Recommendation |
|----|----------|----------------|
| Q1 | Certification: PICO-1 (5.0 mm, full FCC test ≈$10–20k) or pre-certified MINI-1 (≈5.2 mm)? | PICO-1 for the 5 mm brief; budget the test |
| Q2 | Charging: NFC through the glass face, or Qi through the face? | NFC (PTX30W) |
| Q3 | Poll every 15 min (≈6 days battery) or 5 min (≈2 days)? | 15 min; 60 s while notes are queued |
| Q4 | Approve the dev-kit order (02 §A, ≈$120) | Yes, so P1 starts in January 2027 |
| Q5 | Allow `lot-systems.com`, `brand.lot-systems.com`, `institute.lot-systems.com`, `*.platformio.org` in this routine's network settings | Yes: unblocks the brand pass and the first firmware compile |

## 5. Next session (04)

1. Rev A schematic in KiCad (`hardware/lot-01/pcb/`), generated from `rev-a-pinmap.csv`; export a netlist.
2. Compile the firmware (needs `*.platformio.org`, or a GitHub Actions job) and fix errors.
3. Screenshot Settings → Devices with a local Postgres and add it to 05 §7 and the user manual.
4. Brand pass once `brand.lot-systems.com` is reachable.
