# 07 · Companion Software: connecting the firmware to LOT

| Piece | Where | Status (HW-02, 2026-12-02) |
|---|---|---|
| **Device simulator + mock LOT API** | `software/device-sim.mjs` | ✅ Runs. `node device-sim.mjs demo` passes end-to-end |
| **Server connector** (Fastify plugin) | `src/server/routes/device-api.ts`, `src/server/models/device.ts`, `migrations/20261202120000_add-lot-pager-devices.cjs` | ✅ **Built (HW-02).** 22/22 end-to-end checks pass against a real server + Postgres 16 |
| **User-side device routes** (`/api/devices`) | same file, `deviceUserRoutes` | ✅ Built: pair by code, list, rename, revoke, send test message |
| **Log tab renderer** for `device_*` events | `src/client/components/Logs.tsx` | ✅ Built: `PAGER COPY:` / `PAGER ENV:` / `PAGER:` blocks |
| **Connector acceptance test** | `software/e2e-connector.mjs` | ✅ Runs against any LOT server (`LOT_BASE`, `LOT_SESSION`) |
| **Firmware skeleton** | `firmware/main.c`, `firmware/partitions.csv` | 📝 Skeleton. Drivers are stubs (P1) |
| Web-BLE provisioning page `lot-systems.com/pair` | client route, Improv Wi-Fi SDK | ⏳ P2 |
| Settings › Devices UI (screens on top of `/api/devices`) | `src/client` | ⏳ P2, API ready |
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

## Run the connector acceptance test against a real server

```bash
# a LOT server with the migration applied; LOT_SESSION = the auth_token cookie of a disposable test user
LOT_BASE=http://localhost:4400 LOT_SESSION=… node docs/hardware/lot-pager/software/e2e-connector.mjs
```

## Integration steps for P2 (in order)

1. ✅ Migration: `devices`, `device_pair_requests`, `device_notifications` (06 §3). Up/down/up tested.
2. ✅ Sequelize models in `src/server/models/device.ts`, exported from `models/index.ts`.
3. ✅ `src/server/routes/device-api.ts` registered at `/api/device/v1` beside `publicApiRoutes` (no cookie).
4. ✅ The 4 device events are whitelisted in `GET /api/logs` (via `DEVICE_LOG_EVENTS`) and rendered in the Log tab.
5. ✅ Cookie-authed `/api/devices`: `GET /`, `POST /pair {user_code}`, `PATCH /:id {name}`, `DELETE /:id`, `POST /:id/test {text}`.
6. ⏳ Scheduler job: AI notifications through `enqueueDeviceNotification()`. Rate-limited, quiet hours, ≤ 64 characters.
7. ⏳ Settings › Devices screens + the `/pair` page (code entry + Web-BLE Wi-Fi provisioning).
8. ⏳ Run `e2e-connector.mjs` against staging, then the dev kit (02 §A).

> **Repo gotcha:** `.gitignore` has a bare `server/` rule. New files under `src/server/` must be added with
> `git add -f`. If they aren't, the imports resolve locally but the deploy breaks.
