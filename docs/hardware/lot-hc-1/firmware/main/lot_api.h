// LOT HC-1 — LOT API connector + board services (interfaces; implemented in S5)
#pragma once
#include <stddef.h>
#include <stdint.h>
#include "config.h"

typedef struct { float t, rh, p; uint16_t iaq; uint8_t bat; } lot_env_t;

typedef struct {
    char nid[16];
    char text[HC1_TEXT_MAX + 1];
    char cursor[25];
    uint8_t priority;
} lot_msg_t;

int  lot_api_connect(void);                       // Wi-Fi fast-connect + TLS session
void lot_api_disconnect(void);
int  lot_api_poll(const char *since, const lot_env_t *env, lot_msg_t *out, uint32_t *next_poll_s);
int  lot_api_copy(const char *nid, const char *text, const char *pressed_at);
void lot_api_now_iso(char *buf, size_t len);      // SNTP-backed RTC time

void lot_sensors_read(lot_env_t *out);            // BME688 + fuel gauge
void lot_ui_show(const char *text);               // Memory LCD render
void lot_haptic_buzz(uint8_t pulses);
