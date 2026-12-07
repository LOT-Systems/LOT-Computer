# LOT Pager — Assembly & Test Manual

**Model SQ01 · Manual M-03 · Rev 0.1 · 2026-12-07** · *For the 100-unit run (bench, USA)*

## 1. Station list

| Station | Equipment |
|---|---|
| S1 PCBA test | Pogo jig (8 pins, 2.54 mm), USB hub, laptop with Node 18 + PlatformIO, bench supply 3.8 V w/ current readout |
| S2 Bond | Glass press fixture (30 N), lint-free wipes, IPA 99 %, die-cut adhesives, cure rack |
| S3 Assembly | ESD mat + strap, tweezers, FPC latch tool, fine-tip iron (battery tabs), hot plate 80 °C (rework only) |
| S4 Final test | LOT Puck, test Wi-Fi AP "LOT-FACTORY", factory LOT account, RSSI reference spot at 1 m |
| S5 Inspect + pack | 5000 K light box, protective film, packaging |

## 2. S1 — PCBA test (each board)

1. Seat board on jig. Apply 3.8 V on VBAT. **Idle current after boot < 60 mA; after sleep < 40 µA.**
2. Flash: `pio run -e square01 -t upload` (USB pads).
3. Serial console → `INFO`: record MAC → serial label `SQ01-<last 6 hex>`.
4. Automatic self-test (Phase 3 jig script): I2C sees 0x36, 0x68, 0x77; LCD pattern; camera
   frame; ERM pulse; button press prompt.
5. Fail → red bin with failure code. Pass → green tray.

## 3. S2 — Glass to bezel

1. Clean the bezel recess and the glass with IPA; dry 60 s.
2. Apply the die-cut adhesive to the bezel, peel, place the glass with the fixture pins.
3. Press 30 N for 10 s. Rack for **24 h** before S3.

## 4. S3 — Assembly

1. Bond the LCD to the glass back (alignment marks); latch the LCD FPC into J1.
2. Coil + ferrite onto the LCD back (adhesive side down), coil leads to PCB pads.
3. Place the PCBA, latch the camera FPC into J2, fit the button cap + dome retainer.
4. PORON pad + cell into the shell; solder cell tabs (**cell at 30–50 % SoC; never short; 1 s max per joint**).
5. Lay the shell adhesive ring, align the snap tabs, close, press 20 N for 10 s.
6. Measure thickness at 5 points: within spec (6.0 + 0.10 Rev A).

## 5. S4 — Final test

| Step | Pass |
|---|---|
| On Puck | `+` shows within 5 s |
| Battery read | 20–60 % |
| Provision | `node tools/lot-pager.mjs provision --port … --ssid LOT-FACTORY --token <factory token>` |
| Poll | Factory page "SQ01 TEST" appears + buzz |
| Copy | Log entry `device_copy` "SQ01 TEST" appears in the factory account |
| RSSI | ≥ −70 dBm at the 1 m spot (from telemetry) |
| Reset | `CLEAR` → device shows *Pair at lot-systems.com* |
| Revoke | Delete the factory device record (`DELETE /api/devices/:id`) |

## 6. Secure boot / flash encryption (PVT only — irreversible)

Burned on the S1 jig after Phase 3 sign-off with Espressif `espsecure`/`espefuse`. Keys: one signing
key per program, stored offline with two custodians. **Never** burn eFuses on EVT/DVT units.

## 7. S5 — Inspect & pack

Mirror face: no scratch visible at 30 cm under the light box. Gap ≤ 0.05 mm all round. Film on. Pack
device face-down in the tray, Puck + cable beneath, quick-start card on top.

## 8. Records

One row per unit in the build sheet: serial, MAC, PCBA test result, thickness, final-test RSSI,
battery %, operator, date. Keep for the warranty period.
