/**
 * LOT SYSTEMS CORPORATION · LOT-HW-01 firmware
 * Session capsule: CBOR map {v,d,s,t,b,e,w} → raw deflate. Spec: hardware/docs/06-FIRMWARE.md §4
 */
#pragma once
#include <stddef.h>
#include <stdint.h>

#define LOT_CAPSULE_MAX_EVENTS 8
#define LOT_CAPSULE_MAX_ID 15

typedef enum { LOT_EV_COPY = 0, LOT_EV_ACK, LOT_EV_PHOTO } lot_event_kind_t;

typedef struct {
    lot_event_kind_t kind;
    char id[LOT_CAPSULE_MAX_ID + 1]; /* message id (copy/ack) or upload ref (photo) */
} lot_event_t;

typedef struct {
    uint8_t device_id[8];
    uint32_t session;
    uint32_t unix_time;
    uint8_t battery_pct;
    lot_event_t events[LOT_CAPSULE_MAX_EVENTS];
    uint8_t n_events;
    int has_env;
    int16_t temp_c100;  /* °C × 100 */
    uint16_t rh_x10;    /* %RH × 10 */
    uint16_t hpa_x10;   /* hPa × 10 */
    uint16_t iaq;       /* BSEC IAQ index */
    uint8_t ai_class;   /* BME AI-Studio class id */
} lot_capsule_t;

/** Encode as CBOR (uncompressed). Returns bytes written, or 0 if out too small. */
size_t lot_capsule_cbor(const lot_capsule_t *c, uint8_t *out, size_t cap);

/** Returns 0 on success; appends an event, ignoring overflow beyond LOT_CAPSULE_MAX_EVENTS. */
int lot_capsule_add(lot_capsule_t *c, lot_event_kind_t kind, const char *id);

/**
 * Raw-deflate hook. On target this wraps ROM miniz tdefl; on host tests it wraps zlib.
 * Returns compressed length, or 0 on failure.
 */
size_t lot_deflate_raw(const uint8_t *in, size_t n, uint8_t *out, size_t cap);

/** CBOR + deflate in one call. Returns compressed length or 0. */
size_t lot_capsule_pack(const lot_capsule_t *c, uint8_t *out, size_t cap);
