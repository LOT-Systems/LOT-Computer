#include <string.h>
#include "inbox.h"
#include "esp_attr.h"

static RTC_DATA_ATTR inbox_item_t s_items[INBOX_MAX];
static RTC_DATA_ATTR int s_count;
static RTC_DATA_ATTR int s_current = -1;

void inbox_replace(const inbox_item_t *items, int n) {
    if (n > INBOX_MAX) n = INBOX_MAX;
    // keep "fired" flag for items that already fired (same id)
    inbox_item_t next[INBOX_MAX];
    for (int i = 0; i < n; i++) {
        next[i] = items[i];
        for (int j = 0; j < s_count; j++)
            if (strcmp(s_items[j].id, items[i].id) == 0) next[i].fired = s_items[j].fired;
    }
    memcpy(s_items, next, sizeof(inbox_item_t) * n);
    s_count = n;
    s_current = -1;
}

inbox_item_t *inbox_next_due(uint32_t now) {
    int best = -1;
    for (int i = 0; i < s_count; i++)
        if (!s_items[i].fired && s_items[i].fire_at <= now &&
            (best < 0 || s_items[i].fire_at < s_items[best].fire_at)) best = i;
    if (best < 0) return NULL;
    s_items[best].fired = true;
    s_current = best;
    return &s_items[best];
}

uint32_t inbox_next_fire_at(void) {
    uint32_t t = 0;
    for (int i = 0; i < s_count; i++)
        if (!s_items[i].fired && (t == 0 || s_items[i].fire_at < t)) t = s_items[i].fire_at;
    return t;
}

inbox_item_t *inbox_current(void) {
    return (s_current >= 0 && s_current < s_count) ? &s_items[s_current] : NULL;
}
