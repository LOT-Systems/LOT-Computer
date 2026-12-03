# LOT Tile firmware (skeleton v0.1)

This is the target-agnostic skeleton. It defines the protocol structs and the state machine,
and it is not yet a buildable ESP-IDF project; `idf.py create-project` scaffolding lands in P1.

- `main/lot_api.h`: the endpoints and compact payloads from 06-LOT-API-CONNECTOR.
- `main/lot_tile_main.c`: the wake → poll → render → sleep loop, with HAL stubs.
- `sim/tile_sim.mjs`: Node 18+ simulator. `LOT_BASE=https://lot-systems.com LOT_TOKEN=... node sim/tile_sim.mjs`
  polls the inbox and lets you press "c" to Copy. It is used to test the server connector before hardware exists.
