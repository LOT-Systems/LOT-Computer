# 07 · Companion Software: connecting the firmware to LOT

| Piece | Where | Status (HW-01) |
|---|---|---|
| **Device simulator + mock LOT API** | `software/device-sim.mjs` | ✅ Runs. `node device-sim.mjs demo` passes end-to-end |
| **Server connector** (Fastify plugin) | `software/device-api.draft.ts` → `src/server/routes/device-api.ts` | 📝 Draft. Needs models, a migration and registration (P2) |
| **Firmware skeleton** | `firmware/main.c`, `firmware/partitions.csv` | 📝 Skeleton. Drivers are stubs (P1) |
| Web-BLE provisioning page `lot-systems.com/pair` | client route, Improv Wi-Fi SDK | ⏳ P2 |
| Settings › Devices UI | `src/client` | ⏳ P2 |
| AI notification scheduler | `src/server/scheduled-jobs.ts` + `aiEngineManager` | ⏳ P2 |
| Factory tool (flash, eFuse, self-test, QR) | `hardware/sq01-factory/` (Python + esptool) | ⏳ P4 |

## Run the simulator

```bash
cd docs/hardware/lot-pager/software
node device-sim.mjs demo                         # self-test: pair → "Coffee time!" → Copy → Log
node device-sim.mjs mock 8787                    # terminal 1: mock API
node device-sim.mjs device http://127.0.0.1:8787 # terminal 2: open /mock/approve?code=… to pair
```

When the real connector is live on staging, point the device mode at it:
`node device-sim.mjs device https://staging.lot-systems.com`. The same contract then tests the production code.

## Integration steps for P2 (in order)

1. Migration: `devices`, `device_pair_requests`, `device_notifications` (06 §3).
2. Sequelize models in `src/server/models/` + export from `models/index.ts`.
3. Move the draft to `src/server/routes/device-api.ts`, and register it with prefix `/api/device/v1` beside `publicApiRoutes`.
4. Add the 4 device events to `displayableEvents` in `GET /api/logs`, plus a Log-tab renderer: icon ▣, "Copied from Pager".
5. Add the `POST /api/devices/pair/approve {user_code}` (cookie-authed) and `GET/DELETE /api/devices` routes for the Settings UI.
6. Scheduler job: AI notifications. Rate-limited, quiet hours, ≤ 64 characters.
7. Run the simulator against staging, then the dev kit (02 §A).
