/**
 * LOT SYSTEMS CORPORATION · raw deflate on target via the ESP32 ROM miniz (tdefl).
 */
#include "lot_capsule.h"
#include "rom/miniz.h"

size_t lot_deflate_raw(const uint8_t *in, size_t n, uint8_t *out, size_t cap) {
    /* flags: 128 probes, no zlib header → raw deflate stream (matches zlib windowBits = -15) */
    return tdefl_compress_mem_to_mem(out, cap, in, n, 128);
}
