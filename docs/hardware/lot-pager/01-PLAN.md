# 01 — LOT Pager: Product Plan

**Program:** HW-01 · **Owner:** S-2 Vadik Marmeladov, Inventor, COSMO® CIA · **Status:** R0 Definition (complete) → R1 Bring-up
**Units:** 100 (first production run) · **Fab partner:** PCBWay (PCB, PCBA, CNC and finishing)

---

## 1. What it is

The LOT Pager is the physical edge of lot-systems.com. It sits on a desk or in a pocket and has three jobs:

1. It **shows short autonomous messages** from the LOT site, at most 64 characters. Examples: "Coffee time!", "Log one thing you learned today.", or a site/AI message. Each new message gives one haptic pulse, like a pager.
2. **Copy.** One button. A press sends the message on screen back to the site, where it appears in the user's **Log** tab as a `DEVICE:` entry.
3. **Senses the room.** Temperature, humidity, pressure and gas/air quality from a Bosch BME688. A low-power Himax AI camera supports presence sensing and later visual capture.

It has no ports, no app store and no feed. It is a silent square of steel that speaks rarely.

## 2. Industrial design

| Property | Spec |
|---|---|
| Envelope | **40.0 × 40.0 × 5.0 mm** square (flat, silver) |
| Body | **2 parts of 316L stainless steel**: a front plate and a back frame, joined by 4 × M1.0 Torx screws plus a perimeter gasket |
| Front face | Polished 316L, **#8 mirror** finish, no markings |
| Back face | Bead-blasted 316L frame holding a 34 × 34 mm cover glass. Under the glass: the 1.28″ memory LCD and the camera. A stainless **Copy** button sits beside the glass |
| Mass | ≈ 22 g (target ≤ 25 g) |
| Colour | Steel silver only. The screen is reflective silver-grey |
| Marking | Laser on the back frame edge: LOT mark, serial, FCC ID |

## 3. System architecture

```
 ┌──────────────── lot-systems.com (existing server) ─────────────────┐
 │  AI engines / scheduled jobs ──► enqueuePagerMessage()             │
 │  User (site) ──► POST /api/devices/notify                          │
 │  Ambient clock nudges (user TZ) ─┐                                  │
 │                                  ▼                                  │
 │        /api/device/v1/next  (compressed 64-char pager message)      │
 │        /api/device/v1/copy  ──► Log(event='device_copy') ──► Log tab │
 │        /api/device/v1/telemetry (weather + battery)                 │
 └──────────────────────────────▲─────────────────────────────────────┘
                                │ HTTPS, Bearer device token (lotd_…)
                                │ Wi-Fi 2.4 GHz, polled every 10 min (30 min at night)
 ┌──────────────────────────────┴─────────────────────────────────────┐
 │ LOT Pager (ESP32-S3)                                                │
 │  Sharp memory LCD · Copy button · ERM haptic · BME688 · BMI270      │
 │  HM0360 camera · MAX17048 gauge · BQ51050B Qi Rx/charger · 100 mAh  │
 └─────────────────────────────────────────────────────────────────────┘
```

**Why polling, not push.** A permanently connected Wi-Fi radio costs 1–2 mA on average, which would empty a 100 mAh cell in 2–4 days. A wake → poll → sleep cycle of about 3 s at roughly 90 mA, every 10 minutes, gives about 9 days on paper. The measured target is 6 days or more. Pager-grade latency of 10 minutes is acceptable for ambient nudges. A press of Copy always works instantly.

## 4. Requirements traceability

| # | Requirement (Inventor brief) | How it is met | Where |
|---|---|---|---|
| 1 | PCBWay | PCB, PCBA, CNC 316L, polishing, glass sourcing and box build are quoted at PCBWay | 09 |
| 2 | Pager-like notification from an AI-powered site | `/api/device/v1/next` queue: AI/site/system messages plus ambient clock nudges, with a haptic pulse | 07, `device-api.ts` |
| 3 | 2-part stainless steel body | 316L front plate and back frame | 04 |
| 4 | Flat silver square 4 × 4 cm × 5 mm | 40 × 40 × 5.0 mm. The stack-up closes with 0.4 mm margin | 04 §3 |
| 5 | Camera | Himax HM0360 AI vision sensor (DVP) | 02, 05 |
| 6 | LOT API connector | LOT Device API v1 is built into the site server | 07 |
| 7 | Result in PDF manuals | Every document is rendered to `pdf/` | `pdf/` |
| 8 | Compress information each session | 64-char ASCII pager compression on the wire, plus a ≤ 10-line session capsule | 07 §3, SR |
| 9 | Firmware documents | Firmware architecture, state machine and build guide | 06 |
| 10 | Software to connect with firmware | Server API, provisioning tool and device simulator | 07, `tools/` |
| 11 | Separate documents | 10 standalone documents plus BOM CSV | this folder |
| 12 | Charger | LOT Dock: a Qi puck with a 40 × 40 recess | 08 |
| 13 | 100 units run | MFG plan, cost roll-up, yield and spares | 02, 09 |
| 14 | Weather sensor | BME688 (T / RH / P / gas) behind an ePTFE vent | 05 |
| 15 | AI-grade off-the-shelf sensors | BME688 (BME AI-Studio), BMI270 (AI gestures), HM0360 (always-on AI vision) | 02 |
| 16 | Copy button → site Log tab | `POST /copy` → `Log(event:'device_copy')` → `DEVICE:` block in Logs.tsx | 07, code |
| 17 | One side polished stainless | Front plate with #8 mirror finish | 04 |
| 18 | Other side: camera, screen, button | Back frame, glass window, LCD, camera, Copy button | 04 |
| 19 | Wireless charger | BQ51050B Qi receiver and a ring coil around the display | 08 |

## 5. Experience rules (LOT doctrine applied to hardware)

* **Rare and calm.** At most one buzz per message, and no sounds. At night (23:00–07:00 local) the device polls every 30 minutes and ambient nudges stop.
* **One button, three gestures.** Tap = Copy to Log. Hold 1.5 s = dismiss. Hold 10 s = factory reset.
* **Readable in daylight, zero glow.** The reflective memory LCD keeps its image at about 10 µW and needs no backlight.
* **Private by default.** The camera is off unless an explicit feature enables it, so photos never leave the device in v1. Only a sha256 hash of the device token is stored on the server.
* **Terminal-grade type.** Uppercase 8 × 16 bitmap font, matching the LOT Terminal Grid.

## 6. Out of scope for v1

* Photo upload and cloud vision (planned for R5, opt-in only)
* Cellular or LoRa connectivity
* Waterproofing beyond IP54 (splash)
* Qi certification (the WPC logo). The device is Qi-*compatible*, which needs no logo licence for 100 units.
