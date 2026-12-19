// LOT Pager — runtime configuration
#pragma once

#define LOT_API_HOST        "lot-systems.com"
#define LOT_API_BASE        "/api/device/v1"
#define LOT_PAGER_MAX_CHARS 64
#define LOT_DEFAULT_POLL_S  600       // server may override via /hello and /next
#define LOT_TELEMETRY_EVERY 3         // send weather/battery every N polls (~30 min daytime)
#define LOT_HTTP_TIMEOUT_MS 8000
#define LOT_LONG_PRESS_MS   1500      // long press = dismiss (ack) without copying
#define LOT_FACTORY_PRESS_MS 10000    // 10 s hold = factory reset (clear Wi-Fi + token)

// NVS namespace / keys (provisioned over USB serial or BLE, see tools/)
#define NVS_NS        "lot"
#define NVS_WIFI_SSID "ssid"
#define NVS_WIFI_PASS "pass"
#define NVS_TOKEN     "token"
