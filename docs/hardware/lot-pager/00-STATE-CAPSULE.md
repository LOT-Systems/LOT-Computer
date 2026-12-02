# 00 · State Capsule: LOT Pager (SQUARE-01)

> The compressed state of the whole program. Each session reads this first and rewrites it last.
> Brief item 8, "compress the information in each session", applies to the docs as well as the radio.

**As of:** 2026-12-02 · session HW-02 · branch `claude/brave-lamport-3tzhhh`

## What it is (3 lines)
A 40 × 40 × 5 mm, two-part 316L stainless pager. The back is mirror-polished. The front has glass, a Sharp memory LCD, an OVM7692 camera and a Copy button.
It is built on an ESP32-S3, a BME688 (AI gas/weather sensor), a BMI270 (AI tap sensor) and a BQ51050B Qi receiver with an ~85 mAh cell. It charges face-down on the LOT Dock.
lot-systems.com pre-schedules AI notes such as "Coffee time!". Copy → `device_copy` in the Log tab. The run is 100 units, built by PCBWay.

## Done
| Session | Delivered |
|---|---|
| HW-01 (12-01) | 10 spec docs + PDFs: plan, BOM with links, enclosure, PCBWay electronics, firmware, API contract, charger, manual. Simulator and firmware skeleton |
| HW-02 (12-02) | **The server connector is real code in `src/`**: migration (3 tables), models, `/api/device/v1` device routes, `/api/devices` user routes, Log whitelist and Log-tab renderer. **22/22 E2E checks pass** on a real server + Postgres |

## Next (in order)
1. **Vadik:** answer D-1…D-6 (01 §5). Hardware layout is blocked until then.
2. Settings › Devices screens + the `/pair` code-entry page, built on the existing `/api/devices`.
3. AI notification scheduler job that calls `enqueueDeviceNotification()`, with quiet hours and a 12/day cap.
4. Deploy to staging → run `software/e2e-connector.mjs` there → order the dev kit (02 §A, ~USD 150–250).
5. KiCad schematic rev A (after D-2/D-3).

## Open decisions
D-1 name · D-2 camera Z (5.0 strict vs 5.5) · D-3 bare chip vs certified module · D-4 finishes · D-5 camera privacy · D-6 public sale vs closed program.

## Known constraints
- Steel blocks Qi and RF. The coil and antenna sit behind the front glass.
- Z margin is 0.30 mm in the tightest zone.
- Bare-chip certification costs ~USD 15–30 k.
- brand / about / CQGS sites: not reachable from the cloud sessions (network policy) on 12-01 or 12-02.
- `.gitignore` `server/` rule: `git add -f` new `src/server/*` files.
