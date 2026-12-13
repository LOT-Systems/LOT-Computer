#pragma once
// Defaults — real values are provisioned over USB serial by tools/lot_pager_bridge.py
// and stored in NVS. Never hardcode a token in source.
#define LOT_API_BASE        "https://lot-systems.com/api/device"
#define LOT_POLL_SECONDS    300      // server may override via "pollSeconds"
#define LOT_TEXT_MAX        48       // server budget; laid out as 6 rows × 10 cols by lot_text.h
#define LOT_INBOX_CACHE     8
#define LOT_TELEMETRY_EVERY 3        // send telemetry every Nth wake
