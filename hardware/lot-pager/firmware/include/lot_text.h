#pragma once
// LOT·PAGER pure text layout. No Arduino dependencies, so it is unit-tested on the host:
//   g++ -std=c++17 -Iinclude test/test_lot_text.cpp -o /tmp/t && /tmp/t
//
// Screen: 128×128 Sharp memory LCD. Body font = GFX size 2 → 12×16 px cells.
// Body area starts at y=28, so 6 lines × 10 columns fit (28 + 6·16 = 124 ≤ 128).
// The server already compresses every line to ≤ 48 chars (LOT_TEXT_MAX).
#include <stddef.h>
#include <string.h>

#define LOT_COLS 10
#define LOT_ROWS 6

// Word-wraps `in` into `rows` lines of at most `cols` chars (no mid-word breaks unless a
// single word is longer than a line). Multi-byte UTF-8 is replaced by '?' first, because
// the GFX built-in font is ASCII only. Returns the number of lines used.
// If the text does not fit, the last line ends with "..".
static inline int lot_wrap(const char* in, char out[][LOT_COLS + 1], int rows = LOT_ROWS,
                           int cols = LOT_COLS) {
  char ascii[160];
  size_t n = 0;
  for (const unsigned char* p = (const unsigned char*)in; *p && n < sizeof(ascii) - 1; ++p) {
    if (*p < 0x80) {
      ascii[n++] = (*p == '\n' || *p == '\t') ? ' ' : (char)*p;
    } else if ((*p & 0xC0) == 0xC0) {   // lead byte of a multi-byte char → one '?'
      if (p[0] == 0xE2 && p[1] == 0x80 && p[2] == 0xA6) {  // U+2026 "…" → ".."
        if (n < sizeof(ascii) - 2) { ascii[n++] = '.'; ascii[n++] = '.'; }
      } else {
        ascii[n++] = '?';
      }
    }                                    // continuation bytes are skipped
  }
  ascii[n] = 0;

  int line = 0;
  for (int r = 0; r < rows; ++r) out[r][0] = 0;
  size_t i = 0;
  while (ascii[i] == ' ') ++i;
  while (ascii[i] && line < rows) {
    // Longest run that fits on this line, preferring a break at a space.
    size_t len = strlen(ascii + i);
    size_t take = len <= (size_t)cols ? len : (size_t)cols;
    if (len > (size_t)cols) {
      size_t sp = take;
      while (sp > 0 && ascii[i + sp] != ' ') --sp;
      if (sp > 0) take = sp;             // break at the space (the space is dropped)
    }
    size_t t = take;
    while (t > 0 && ascii[i + t - 1] == ' ') --t;  // trim trailing spaces
    memcpy(out[line], ascii + i, t);
    out[line][t] = 0;
    ++line;
    i += take;
    while (ascii[i] == ' ') ++i;
  }
  if (ascii[i] && line == rows) {        // overflow → mark the last line
    char* last = out[rows - 1];
    size_t l = strlen(last);
    if (l > (size_t)cols - 2) l = cols - 2;
    last[l] = '.'; last[l + 1] = '.'; last[l + 2] = 0;
  }
  return line;
}
