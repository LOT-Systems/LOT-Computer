# 00 · State capsule: LOT-01 (read this first, every session)

**Updated:** 2026-12-16, Session 02 · **Phase:** P0 Definition · **Canonical branch:** `claude/brave-lamport-gd8maa`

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
COST  : ≈$133 device + ≈$28 dock · run ≈$42–52k with certification
```

## 2. Consolidation of earlier runs (compression)

This routine ran 20 times (2026-11-25 → 2026-12-15). Each run started from `master` on its own branch,
and none were merged, so each one redid the design from scratch. Session 02 adopts the 2026-12-15 branch
(`9u4xx1`) as the baseline and records what the other 19 runs agreed on:

| Question | Earlier runs | Settled as |
|----------|--------------|------------|
| MCU | ESP32-S3 family in **20 / 20** | ESP32-S3-PICO-1 (D-01) |
| Screen | Sharp memory LCD in **19 / 20** (LS013B7DH03 in 15), OLED in 1 | LS013B7DH03 (D-02) |
| Charging | Qi under a glass/ceramic window or pogo pins in most; NFC WLC (PTX30W) in 4 | **Open: decision Q2** (NFC keeps the back fully steel) |
| Server connector | Written in 7 runs, with incompatible APIs | One API: `05-LOT-API-CONNECTOR.md` v1 |
| Settings → Devices panel | Already written once (branch `qkx6qf`, `DevicesSettings.tsx`) | Port it to API v1 in C-0.2 instead of rewriting |

**Rule from now on:** every session builds on this branch and this capsule. It does not start a new design.

## 3. Status board

| Area | State | Evidence |
|------|-------|----------|
| Docs 01–09 + PDFs | ✅ v1 | `docs/hardware/`, `pdf/` |
| Server connector v1 | ✅ committed in Session 02, type-checks, 7 unit checks pass | `src/server/routes/device-api.ts`, `hardware/lot-01/tests/` |
| Log tab `COPY:` | ✅ | `Logs.tsx`, `api.ts` |
| Firmware 0.1 + CA pinning | 🟡 written, **never compiled** (PlatformIO registry blocked in the cloud sandbox) | `hardware/lot-01/firmware/` |
| Host tool `lotctl` | ✅ | `hardware/lot-01/tools/lotctl.py` |
| Schematic (KiCad) | ⬜ not started | — |
| Enclosure CAD (STEP) | ⬜ not started | — |
| Brand alignment | ⬜ blocked: lot-systems.com domains not allowed by this environment's network settings | — |
| Live test on staging | ⬜ needs a deployed staging server | `lotctl sim pull` |

## 4. Open decisions for Vadik

| ID | Question | Recommendation |
|----|----------|----------------|
| Q1 | Certification: PICO-1 (5.0 mm, full FCC test ≈$10–20k) or pre-certified MINI-1 (≈5.2 mm)? | PICO-1 for the 5 mm brief; budget the test |
| Q2 | Charging: NFC through the glass face, or Qi through the face? | NFC (PTX30W): the loop runs around the screen; a Qi coil would need to sit behind the screen or replace part of it (see 07) |
| Q3 | Poll every 15 min (≈6 days battery) or 5 min (≈2 days)? | 15 min; the site shortens it to 60 s while notes are queued |
| Q4 | Approve the dev-kit order (02 §A, ≈$120) | Yes, so P1 starts in January 2027 |

## 5. Next session (03)

1. Port `DevicesSettings.tsx` from branch `qkx6qf` to API v1 (C-0.2: pair from the browser, show the token as a QR code).
2. First netlist for Rev A (`hardware/lot-01/pcb/`), from the pin map in 03.
3. Compile the firmware once a network policy allows `*.platformio.org`, or in CI.
4. Brand pass once `brand.lot-systems.com` is reachable.
