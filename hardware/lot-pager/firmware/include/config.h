#pragma once
// Defaults — real values are provisioned over USB serial by tools/lot_pager_bridge.py
// and stored in NVS. Never hardcode a token in source.
#define LOT_API_BASE        "https://lot-systems.com/api/device"
#define LOT_POLL_SECONDS    300      // server may override via "pollSeconds"
#define LOT_TEXT_MAX        48       // 3 lines × 16 chars on 128×128 at 8×16 font
#define LOT_INBOX_CACHE     8
#define LOT_TELEMETRY_EVERY 3        // send telemetry every Nth wake
