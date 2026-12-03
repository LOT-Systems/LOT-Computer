/* LOT Tile — LOT API connector contract (mirrors docs/hardware/06-LOT-API-CONNECTOR.md) */
#pragma once
#include <stdint.h>

#define LOT_API_BASE        "https://lot-systems.com/api/device/v1"
#define LOT_EP_PAIR         "/pair"
#define LOT_EP_INBOX        "/inbox"      /* GET ?since=<seq> */
#define LOT_EP_COPY         "/copy"
#define LOT_EP_TELEMETRY    "/telemetry"
#define LOT_EP_PHOTO        "/photo"
#define LOT_EP_OTA          "/ota"

#define LOT_MSG_MAX         64            /* chars, server-enforced */
#define LOT_POLL_DEFAULT_S  600           /* server may override via "p" */

typedef struct {
    uint32_t id;                  /* "i" */
    char     text[LOT_MSG_MAX+1]; /* "x" */
    char     kind;                /* "k": 'n' notification, 'a' alert, 'w' weather */
    uint32_t ttl_s;               /* "ttl" */
} lot_msg_t;

typedef struct {
    float   temp_c;   /* tC  */
    uint8_t rh;       /* rh  */
    float   hpa;      /* hPa */
    uint16_t iaq;     /* iaq (BSEC2) */
    uint8_t bat;      /* bat % (MAX17048) */
    int8_t  rssi;     /* rssi dBm */
} lot_telemetry_t;

int lot_pair(const char *code6, char *token_out, int token_len);
int lot_inbox(uint32_t since, lot_msg_t *out, uint32_t *next_poll_s);
int lot_copy(uint32_t msg_id);
int lot_telemetry(const lot_telemetry_t *t);
