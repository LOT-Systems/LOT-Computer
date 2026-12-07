#pragma once

#ifndef LOT_FW_VERSION
#define LOT_FW_VERSION "0.0.0-dev"
#endif

// LOT API Connector
#define LOT_API_HOST       "https://lot-systems.com"
#define LOT_API_BASE       "/device-api/v1"

// Timing
#define POLL_DEFAULT_S     600      // server may override via "next"
#define POLL_MIN_S         60
#define POLL_MAX_S         3600
#define TELEMETRY_EVERY_N  3        // send weather every N polls
#define PAGE_SHOW_MS       20000    // screen stays lit (refresh) before sleep
#define LONG_PRESS_MS      1200     // long press = dismiss
#define HTTP_TIMEOUT_MS    8000

// Display
#define LCD_W              128
#define LCD_H              128
#define PAGE_MAX_CHARS     64
