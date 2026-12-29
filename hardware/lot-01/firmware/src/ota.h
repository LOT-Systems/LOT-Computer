// Firmware update rules (FW-06, Session 14). Host-tested in tests/ota_test.cpp with the same mbedTLS 2.28 API as the ESP32.
//
// Order: the site offers a version in /pull → the unit must be on the dock → GET /fw (signed release) → check the signature →
// GET /fw/bin into the free app slot, hashing on the way → compare the hash → only then make the slot bootable → restart.
// The new image is on probation until it has reached the site once (main.cpp). If it crashes, or cannot reach the site in
// PROBATION_WAKES wakes, the bootloader goes back to the old one.
//
// The signature covers version, size and hash. Version: so an old signed release cannot be offered as a new one.
#pragma once
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <mbedtls/md.h>
#include <mbedtls/pk.h>

namespace ota {
constexpr uint8_t MAX_TRIES = 3;          // per version, then wait for another release
constexpr uint8_t PROBATION_WAKES = 4;    // about 1 hour at the normal poll interval
constexpr uint32_t STALL_MS = 10000, TOTAL_MS = 180000;
constexpr size_t MAX_SIG = 80;            // DER P-256: at most 72 bytes

struct Release { char v[12]; uint32_t size; char sha[65]; char sig[2 * MAX_SIG + 1]; };

// x.y.z → one number, or -1. Strict: no spaces, no suffix, at most 3 digits each.
inline int32_t parseVersion(const char* s) {
  int32_t out = 0;
  for (int part = 0; part < 3; part++) {
    int32_t v = 0; int digits = 0;
    while (*s >= '0' && *s <= '9' && digits < 4) { v = v * 10 + (*s++ - '0'); digits++; }
    if (digits == 0 || digits > 3) return -1;
    out = out * 1000 + v;
    if (part < 2 && *s++ != '.') return -1;
  }
  return *s ? -1 : out;
}

inline bool newer(const char* offered, const char* own) {
  const int32_t a = parseVersion(offered), b = parseVersion(own);
  return a >= 0 && b >= 0 && a > b;
}

enum Decision : uint8_t { GO = 0, NOT_NEWER = 1, NOT_DOCKED = 2, GAVE_UP = 3, NO_KEY = 4 };

inline Decision decide(const char* offered, const char* own, bool onDock, uint8_t tries, bool haveKey) {
  if (!haveKey) return NO_KEY;                 // no public key in this build: updates are off
  if (!newer(offered, own)) return NOT_NEWER;
  if (tries >= MAX_TRIES) return GAVE_UP;
  return onDock ? GO : NOT_DOCKED;
}

inline int hexByte(const char* p) {
  int v = 0;
  for (int i = 0; i < 2; i++) {
    const char c = p[i];
    v = v * 16 + (c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : -1000);
  }
  return v < 0 ? -1 : v;
}

// Lower-case hex → bytes. Returns the length, or 0 if the text is not clean hex or does not fit.
inline size_t unhex(const char* hex, uint8_t* out, size_t cap) {
  const size_t n = strlen(hex);
  if (n == 0 || n % 2 || n / 2 > cap) return 0;
  for (size_t i = 0; i < n; i += 2) {
    const int b = hexByte(hex + i);
    if (b < 0) return 0;
    out[i / 2] = static_cast<uint8_t>(b);
  }
  return n / 2;
}

// Must match message() in tools/fw_release.py.
inline int message(const Release& r, char* out, size_t cap) {
  return snprintf(out, cap, "LOT-01 firmware\n%s\n%lu\n%s\n", r.v, (unsigned long)r.size, r.sha);
}

// True only for an ECDSA P-256 / SHA-256 signature made with the private half of `pubPem`.
inline bool verify(const Release& r, const char* pubPem) {
  uint8_t hash[32], sig[MAX_SIG];
  if (unhex(r.sha, hash, sizeof hash) != sizeof hash) return false;
  const size_t sigLen = unhex(r.sig, sig, sizeof sig);
  char msg[128];
  const int len = message(r, msg, sizeof msg);
  if (sigLen == 0 || len <= 0 || len >= (int)sizeof msg) return false;
  if (mbedtls_md(mbedtls_md_info_from_type(MBEDTLS_MD_SHA256), (const unsigned char*)msg, len, hash) != 0) return false;
  mbedtls_pk_context pk;
  mbedtls_pk_init(&pk);
  const bool ok = mbedtls_pk_parse_public_key(&pk, (const unsigned char*)pubPem, strlen(pubPem) + 1) == 0 &&
                  mbedtls_pk_can_do(&pk, MBEDTLS_PK_ECDSA) && mbedtls_pk_get_bitlen(&pk) == 256 &&
                  mbedtls_pk_verify(&pk, MBEDTLS_MD_SHA256, hash, sizeof hash, sig, sigLen) == 0;
  mbedtls_pk_free(&pk);
  return ok;
}
}  // namespace ota
