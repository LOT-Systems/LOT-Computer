<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Roadmap and Analysis

| Field | Value |
|---|---|
| Document | HW-08 · Roadmap, risk analysis, decisions |
| Revision | A · 2026-12-11 |

## 1. Verdict

**Buildable, with two hard constraints.** The 40 × 40 mm square with a screen, camera, button, weather
sensor and wireless charging is feasible with off-the-shelf parts. **5.0 mm thickness and an
all-stainless body are the two risks.** Both resolve if the front is a glass window (all RF and Qi go
through it) and the first engineering build is 6.0 mm. The pilot of 100 units costs about **$31–34k** and takes about **5 months**.

## 2. Risk register

| # | Risk | Likelihood | Impact | Mitigation | Owner/phase |
|---|---|---|---|---|---|
| R1 | Steel shell kills Wi-Fi/BLE range | High | High | Antenna under the glass strip, keep-out from the coil, measure RSSI in EVT; fallback: a ceramic insert in the frame edge | EVT |
| R2 | Qi through the stack is inefficient, or the back plate heats | Medium | High | Face-down charging through the glass, ferrite on both sides, 41 °C gate; Plan B: **NFC wireless charging** (NFC-WLC, ≈ 1 W, small antenna) or hidden 2-pin pogo + magnetic puck | EVT |
| R3 | 5.0 mm does not close | High | Medium | EVT at 6.0 mm; DVT at 5.0 mm with a bare-chip ESP32-S3 (needs full FCC, + $15–25k) or a thinner 1.5 mm cell (−20 % battery) | DVT |
| R4 | Custom LiPo MOQ (often 500+) | Medium | Medium | Pay for 500 cells (≈ $1.5k) and keep the rest for v2 / service | DVT |
| R5 | HM0360 module sourcing in small quantity | Medium | Medium | Second source: a thin OV/GC VGA module (e.g. GC0308-class) on the same DVP footprint | EVT |
| R6 | BME688 temperature bias from MCU heat inside steel | High | Low | PCB thermal slot, duty-cycled Wi-Fi, per-unit offset, BSEC2 self-heating compensation | DVT |
| R7 | Mirror polish damaged in assembly | Medium | Medium | PE film from polishing through packing; cosmetic AQL | PVT |
| R8 | Privacy concerns about a camera | Medium | High (brand) | Camera powered only on a long press, no streaming, glass mask hides the lens, the Log shows every capture | All |
| R9 | Server cost per poll | Low | Low | Autonomous slot has no AI call; the server sets `n` | Done |

## 3. Roadmap

### Track A: Software (this repo)

| Sprint | Deliverable | Status |
|---|---|---|
| SW-1 | Device API v1: pair/unpair/push, pager poll, Copy → Log tab, telemetry | **Done (session 1)** |
| SW-2 | Feed the AI engines (scheduled jobs, self-care, weather) into `pagerQueue`, at most 6 a day, quiet hours | Next |
| SW-3 | Settings → Devices page: pair (Web Bluetooth/Web Serial), rename, revoke, "Send to pager" box, last-seen and battery | Next |
| SW-4 | Rate limiting, `/v1/copy/image`, CBOR, OTA manifest in the pager response | Later |
| SW-5 | Admin fleet view (100 units: fw, battery, last seen) | Later |

### Track B: Firmware (`hardware/firmware`)

| Sprint | Deliverable | Status |
|---|---|---|
| FW-1 | Wake/sleep loop, API client, LCD draw, BME688 read, Copy | **Skeleton (session 1)** |
| FW-2 | BLE provisioning, MAX17048, piezo, Qi state screen | Next |
| FW-3 | HM0360 capture + JPEG, BSEC2, BMI270 orientation | EVT |
| FW-4 | OTA + Secure Boot + flash encryption, factory EOL env | DVT |

### Track C: Hardware

| Sprint | Deliverable | Status |
|---|---|---|
| HW-A | Bench prototype from dev kits + order samples (HW-02 §5) | Next. Needs purchase approval (≈ $400) |
| HW-B | KiCad schematic + 38 × 38 layout + STEP enclosure (6.0 mm EVT) | Next |
| HW-C | PCBWay EVT order (10) | Week 3–6 |
| HW-D | DVT (20) at 5.0 mm | Week 9–15 |
| HW-E | Pilot (100) + compliance | Week 16–21 |

## 4. Decisions needed from the inventor

1. **Thickness:** accept 6.0 mm for EVT? (Recommended. The footprint stays 40 × 40.)
2. **Radio module:** pre-certified module for the pilot (recommended) versus bare chip (thinner, plus certification cost)?
3. **Charging:** face-down Qi through the glass (recommended) versus NFC-WLC versus a magnetic pogo puck?
4. **Final assembly in the USA:** yes or no? This affects the "Made in the USA" claim.
5. **Budget release** for bench samples (≈ $400) and EVT (≈ $2.5k).

## 5. v2 ideas (after the pilot)

- LTE-M/NB-IoT (nRF9151) for a true pager that works without Wi-Fi. Needs a larger RF window.
- Sapphire glass, custom LOT Qi puck in stainless to match.
- On-device AI: the ESP32-S3 vector unit runs a small model on the camera frame to "Copy" text (OCR) instead of a photo.
