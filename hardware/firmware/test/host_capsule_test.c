/* Host test: build a capsule in C, print hex; the Node decoder must read it back.
 * Run: hardware/scripts/test-firmware-host.sh */
#include <stdio.h>
#include <string.h>
#include <zlib.h>
#include "../main/lot_capsule.h"

size_t lot_deflate_raw(const uint8_t *in, size_t n, uint8_t *out, size_t cap) {
    z_stream s; memset(&s, 0, sizeof s);
    if (deflateInit2(&s, 9, Z_DEFLATED, -15, 8, Z_DEFAULT_STRATEGY) != Z_OK) return 0;
    s.next_in = (Bytef *)in; s.avail_in = (uInt)n;
    s.next_out = out; s.avail_out = (uInt)cap;
    int r = deflate(&s, Z_FINISH);
    size_t len = s.total_out;
    deflateEnd(&s);
    return r == Z_STREAM_END ? len : 0;
}

int main(void) {
    lot_capsule_t c = {0};
    const uint8_t id[8] = {0xa1, 0xb2, 0xc3, 0xd4, 0xe5, 0xf6, 0x07, 0x18};
    memcpy(c.device_id, id, 8);
    c.session = 42; c.unix_time = 1796800000; c.battery_pct = 87;
    lot_capsule_add(&c, LOT_EV_COPY, "m_9f2");
    lot_capsule_add(&c, LOT_EV_ACK, "m_9f2");
    lot_capsule_add(&c, LOT_EV_PHOTO, "u_77");
    c.has_env = 1; c.temp_c100 = -125; c.rh_x10 = 413; c.hpa_x10 = 10132; c.iaq = 52; c.ai_class = 3;
    uint8_t out[256];
    size_t n = lot_capsule_pack(&c, out, sizeof out);
    if (!n) { fprintf(stderr, "pack failed\n"); return 1; }
    for (size_t i = 0; i < n; i++) printf("%02x", out[i]);
    printf("\n");
    return 0;
}
