# LOT-SR-20261207 · SQUARE-01 LOT Pager · Session 1 Report

**Date:** 2026-12-07 · **Run:** scheduled task (unattended) · **Branch:** `claude/brave-lamport-hvbp2e`
**Brief:** "Build a hardware computer connected to the LOT site" — S-2 Vadik, Inventor, COSMO® CIA
**Phase reached:** **0 · PLAN — complete.** Software connector implemented and tested. No physical hardware built yet.

---

## 1. Outcome in one paragraph

SQUARE-01 is a 40 × 40 mm, two-part 316L stainless pager. The back is a mirror; the face has a 1.28" Sharp
memory LCD, a GC0308 camera and one **Copy** button. It runs an ESP32-S3-MINI-1 and uses Wi-Fi to poll a new
**LOT API Connector** on lot-systems.com. The site sends calm, AI-composed pages ("Coffee time!"). Pressing Copy
writes the page into the user's **Log tab**. This session produced: a plan with a trace for all 19 brief items, a
costed buying list with links, mechanical, electrical, charger, manufacturing and roadmap documents, a firmware
skeleton, a host CLI with a full device simulator, **five PDF manuals**, and server code for the connector
(model + migration + routes + Log-tab rendering). The connector passed an integration test on PostgreSQL 16.

## 2. Deliverables

| Item | Path |
|---|---|
| Plan + 19-point requirements trace | `hardware/lot-pager/docs/01-PLAN.md` |
| Components buying list, links, cost roll-up | `hardware/lot-pager/docs/02-BOM.md` |
| Mechanical (2-part body, finishes, stack-up) | `hardware/lot-pager/docs/03-MECHANICAL.md` |
| Electrical (blocks, power, pin map, PCB) | `hardware/lot-pager/docs/04-ELECTRICAL.md` |
| Firmware + host software doc | `hardware/lot-pager/docs/05-FIRMWARE.md` |
| LOT API Connector reference | `hardware/lot-pager/docs/06-LOT-API-CONNECTOR.md` |
| Charger (LOT Puck, Qi physics) | `hardware/lot-pager/docs/07-CHARGER.md` |
| 100-unit PCBWay manufacturing plan | `hardware/lot-pager/docs/08-MANUFACTURING-100.md` |
| Roadmap + risk register + analysis | `hardware/lot-pager/docs/09-ROADMAP.md` |
| User manual, Assembly & Test manual (source) | `hardware/lot-pager/manuals/` |
| **PDFs** (M-01 User, M-02 Firmware, M-03 Assembly & Test, M-04 API, Spec Book) | `hardware/lot-pager/pdf/` |
| Firmware (PlatformIO, ESP32-S3) | `hardware/lot-pager/firmware/` |
| Host CLI: pair / page / devices / provision / simulate | `hardware/lot-pager/tools/lot-pager.mjs` |
| PDF builder | `hardware/lot-pager/tools/build_pdfs.py` |
| **Server: device model** | `src/server/models/device.ts` (+ registered in `models/index.ts`) |
| **Server: migration** | `migrations/20261207120000_create-devices.cjs` |
| **Server: routes** | `src/server/routes/device-api.ts` → `/api/devices/*` + `/device-api/v1/*` |
| **Client: Log tab** | `src/client/components/Logs.tsx` renders `COPY:` / `PAGE:` |

## 3. Verification

| Check | Result |
|---|---|
| `tsc --project tsconfig.server.json --noEmit` | ✅ 0 errors |
| `yarn server:build` | ✅ |
| `yarn client:js:build` | ✅ "Client build completed" (existing duplicate-key warnings in `badges.ts`, unrelated) |
| Client `tsc` on `Logs.tsx` | No new errors; 4 existing errors at other lines, unchanged |
| Device API integration test (Postgres 16, Fastify inject, compiled modules) | ✅ **ALL DEVICE API TESTS PASSED** — pair, 401 on missing/unknown token, telemetry range filter, autonomous rule page, manual page, ordering, ack, 90-min gate, Copy uses server text (spoof-proof), Log row + telemetry, page → `copied`, fw/lastSeen recorded, revoke → 401, migration down/up |
| CLI `node --check` | ✅ |
| PDFs rendered (Chromium) and spot-checked visually | ✅ 5 files |
| **Firmware compile** | ❌ **Not run.** The network policy blocked the PlatformIO registry (`HTTPClientError` while installing `espressif32@6.9.0`). Code is unverified on a compiler. |
| Live brand pages (brand.lot-systems.com, /about, institute CQGS) | ❌ Not reachable from this environment (proxy 403). Used the in-repo `docs/corporate/CQGS-WHITE-PAPER-SNAPSHOT.md` and the `LOT-CUBIQ-*` documents instead. |

## 4. Decisions made (need S-2 sign-off)

1. **Thickness: Rev A 6.0 mm, Rev B targets 5.0 mm.** 5.0 mm on day one would need a ~60 mAh custom cell and
   0.4 mm glass; the stack-up is in 01-PLAN §5.
2. **Charges face-down through the screen glass.** Steel blocks and heats in a Qi field, so the polished back
   can't be the charging side. Fallback: hidden pogo pads in the Puck (decided at EVT gate G2).
3. **Wi-Fi direct, polling every 10 min**, not push or BLE. This gives about 8 days of battery and needs no phone app.
4. **Pre-certified ESP32-S3-MINI-1 module** instead of a bare chip. This avoids about $10k of FCC intentional-radiator testing.
5. **Camera ships unpowered.** It gets no power and no software use until Phase 5, and only as an opt-in (privacy).
6. **Final assembly on a LOT bench in the USA**; PCBWay does PCB, PCBA and CNC.

## 5. Analysis — risks that decide the program

| Rank | Risk | Retire by |
|---|---|---|
| 1 | Wi-Fi through a steel body | EVT G2: RSSI ≥ −70 dBm @ 3 m |
| 2 | Qi efficiency and heat through the bezel | EVT G2: ≥ 50 % efficiency, ≤ 8 °C rise |
| 3 | 5.0 mm thickness | DVT G3 |
| 4 | FCC module grant kept valid by layout | DVT pre-scan |

Budget (planning): **≈ $161 per kit variable, ≈ $24–32k program total for 100 units** including NRE.

## 6. Roadmap snapshot

| Phase | When | Gate |
|---|---|---|
| 0 PLAN | Dec 2026 ✅ | — |
| 1 PROTO (dev kits, BOM §A ≈ $160) | Jan 2027 | G1 end-to-end on hardware, ≤ 0.5 mA avg |
| 2 EVT (5 units, 6.0 mm) | Feb–Mar 2027 | G2 RF + Qi |
| 3 DVT (20 units, 5.0 mm try, beta) | Apr–May 2027 | G3 |
| 4 RUN (100 units) | Jun–Jul 2027 | G4 ≥ 95 % yield |
| 5 INTELLIGENCE (camera, BSEC2, tap) | Q3 2027 | — |

## 7. Deploy notes for the server change

Run the migration (creates `devices`) before deploying the code. No new environment variables. Before
shipping hardware, add per-token rate limiting for `/device-api/*` at the proxy. The new routes do nothing
until a device is paired.

## 8. Next session — first actions

1. Compile the firmware (needs PlatformIO registry access in the environment network policy) and fix any drift.
2. Build a **Settings → Devices** panel (pair → token + QR, list, revoke).
3. Add quiet hours and an "AI pages on/off" setting to `/inbox`.
4. Start the KiCad Rev A schematic. Write STEP files for Parts A, B, C and the Puck.
5. Order the BOM §A dev-kit parts (≈ $160) to start Phase 1.

## 9. Compressed session state

```
SQ01 · S1 · 2026-12-07 · PHASE 0 DONE
DONE   plan · BOM($24-32k/100u) · mech · elec · fw-skeleton · CLI+sim · API(impl+tested) · Log-tab COPY/PAGE · 5 PDFs
LOCKED ESP32-S3-MINI-1-N4R2 · LS013B7DH03 · BME688 · BMI270 · BQ51050B · MAX17048 · TPS62840 · GC0308 · 316L 2-part
LOCKED charge face-down through glass · bezel 0.2mm slit · poll 600s · page<=64ch · token sha256
OPEN   5.0mm (Rev A 6.0) · RF through steel · Qi eff · fw NOT compiled · root CA · Settings UI · quiet hours · rate limit
NEXT   compile fw · Settings>Devices UI · quiet hours · KiCad Rev A · STEP A/B/C/Puck · order BOM §A
```
