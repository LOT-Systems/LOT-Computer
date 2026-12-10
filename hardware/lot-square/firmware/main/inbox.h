// LOT Square — pre-fetched notification queue (RTC RAM, survives deep sleep)
#pragma once
#include <stdint.h>
#include <stdbool.h>

#define INBOX_MAX 16
#define INBOX_TEXT_MAX 65   // 64 bytes UTF-8 + NUL

typedef struct {
    char     id[16];
    uint32_t fire_at;            // unix seconds
    char     text[INBOX_TEXT_MAX];
    uint8_t  kind;               // 0 nudge, 1 check-in, 2 insight, 3 system
    bool     fired;
} inbox_item_t;

void          inbox_replace(const inbox_item_t *items, int n);
inbox_item_t *inbox_next_due(uint32_t now);     // oldest unfired item with fire_at <= now
uint32_t      inbox_next_fire_at(void);         // 0 if none pending
inbox_item_t *inbox_current(void);              // last fired (shown on screen; used by Copy)
