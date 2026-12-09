/**
 * LOT SYSTEMS CORPORATION · LOT-HW-01 firmware
 * Minimal CBOR writer for the session capsule. Byte-compatible with
 * hardware/software/lot-bridge/src/cbor.js (verified by firmware/test/host_capsule_test.c).
 */
#include "lot_capsule.h"
#include <string.h>

typedef struct { uint8_t *p; size_t n, cap; int err; } wbuf_t;

static void put(wbuf_t *w, uint8_t b) {
    if (w->n >= w->cap) { w->err = 1; return; }
    w->p[w->n++] = b;
}

static void head(wbuf_t *w, uint8_t major, uint32_t v) {
    uint8_t m = (uint8_t)(major << 5);
    if (v < 24) put(w, m | (uint8_t)v);
    else if (v < 0x100) { put(w, m | 24); put(w, (uint8_t)v); }
    else if (v < 0x10000) { put(w, m | 25); put(w, v >> 8); put(w, v & 0xff); }
    else { put(w, m | 26); put(w, v >> 24); put(w, (v >> 16) & 0xff); put(w, (v >> 8) & 0xff); put(w, v & 0xff); }
}

static void i32(wbuf_t *w, int32_t v) {
    if (v >= 0) head(w, 0, (uint32_t)v);
    else head(w, 1, (uint32_t)(-1 - v));
}

static void text(wbuf_t *w, const char *s) {
    size_t n = strlen(s);
    head(w, 3, (uint32_t)n);
    for (size_t i = 0; i < n; i++) put(w, (uint8_t)s[i]);
}

static void bytes(wbuf_t *w, const uint8_t *b, size_t n) {
    head(w, 2, (uint32_t)n);
    for (size_t i = 0; i < n; i++) put(w, b[i]);
}

static const char *kind_name(lot_event_kind_t k) {
    switch (k) {
        case LOT_EV_COPY: return "copy";
        case LOT_EV_ACK: return "ack";
        case LOT_EV_PHOTO: return "photo";
    }
    return "other";
}

int lot_capsule_add(lot_capsule_t *c, lot_event_kind_t kind, const char *id) {
    if (c->n_events >= LOT_CAPSULE_MAX_EVENTS) return -1;
    lot_event_t *e = &c->events[c->n_events++];
    e->kind = kind;
    strncpy(e->id, id, LOT_CAPSULE_MAX_ID);
    e->id[LOT_CAPSULE_MAX_ID] = '\0';
    return 0;
}

size_t lot_capsule_cbor(const lot_capsule_t *c, uint8_t *out, size_t cap) {
    wbuf_t w = { out, 0, cap, 0 };
    head(&w, 5, c->has_env ? 7 : 6);
    text(&w, "v"); head(&w, 0, 1);
    text(&w, "d"); bytes(&w, c->device_id, 8);
    text(&w, "s"); head(&w, 0, c->session);
    text(&w, "t"); head(&w, 0, c->unix_time);
    text(&w, "b"); head(&w, 0, c->battery_pct);
    text(&w, "e"); head(&w, 4, c->n_events);
    for (uint8_t i = 0; i < c->n_events; i++) {
        const lot_event_t *e = &c->events[i];
        head(&w, 5, 2);
        text(&w, "k"); text(&w, kind_name(e->kind));
        text(&w, e->kind == LOT_EV_PHOTO ? "ref" : "m"); text(&w, e->id);
    }
    if (c->has_env) {
        text(&w, "w"); head(&w, 4, 5);
        i32(&w, c->temp_c100);
        head(&w, 0, c->rh_x10);
        head(&w, 0, c->hpa_x10);
        head(&w, 0, c->iaq);
        head(&w, 0, c->ai_class);
    }
    return w.err ? 0 : w.n;
}

size_t lot_capsule_pack(const lot_capsule_t *c, uint8_t *out, size_t cap) {
    uint8_t raw[384];
    size_t n = lot_capsule_cbor(c, raw, sizeof raw);
    if (!n) return 0;
    return lot_deflate_raw(raw, n, out, cap);
}
