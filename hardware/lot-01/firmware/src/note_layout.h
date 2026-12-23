// Fits a note into the 128×128 memory LCD: largest text size at which every word stays whole (Session 08).
// Header-only, C++11, no Arduino types, so tests/note_layout_test.cpp runs it on the host.
#pragma once
#include <stddef.h>
#include <stdint.h>
#include <string.h>

namespace note {

// Adafruit_GFX built-in font: 6×8 px cell, multiplied by the text size.
enum { X0 = 4, BOX_W = 120, Y0 = 6, BOX_H = 98, MAX_LINES = 9, MAX_COLS = 20, MAX_CHARS = 128 };

struct Layout {
  uint8_t size;                              // Adafruit text size, 3…1
  uint8_t lines;
  int16_t y;                                 // top of the first line (block is centred vertically)
  char line[MAX_LINES][MAX_COLS + 1];
};

inline int cols(int size) { return BOX_W / (6 * size); }
inline int pitch(int size) { return 10 * size; }   // 8 px glyph + 2 px leading, per size
inline int rows(int size) { int r = (BOX_H + 2 * size) / pitch(size); return r < MAX_LINES ? r : (int)MAX_LINES; }

// UTF-8 → what the built-in font can draw. The server shortens long notes with "…" and AI notes use curly quotes and
// dashes; printed raw, each would show as three wrong glyphs. Anything else outside ASCII becomes one '?'.
inline size_t toAscii(const char* in, char* out, size_t cap) {
  size_t n = 0;
  const unsigned char* p = (const unsigned char*)in;
  while (*p && n + 1 < cap) {
    if (*p < 0x80) { out[n++] = *p < 0x20 ? ' ' : (char)*p; p++; continue; }
    uint32_t cp; int extra;
    if ((*p & 0xE0) == 0xC0) { cp = *p & 0x1F; extra = 1; }
    else if ((*p & 0xF0) == 0xE0) { cp = *p & 0x0F; extra = 2; }
    else if ((*p & 0xF8) == 0xF0) { cp = *p & 0x07; extra = 3; }
    else { out[n++] = '?'; p++; continue; }        // stray continuation byte
    p++;
    while (extra && (*p & 0xC0) == 0x80) { cp = (cp << 6) | (*p++ & 0x3F); extra--; }
    if (extra) { out[n++] = '?'; continue; }       // cut-off sequence
    const char* r = "?";
    if (cp == 0x2026) r = "...";
    else if (cp >= 0x2010 && cp <= 0x2015) r = "-";
    else if (cp == 0x2018 || cp == 0x2019) r = "'";
    else if (cp == 0x201C || cp == 0x201D) r = "\"";
    else if (cp == 0x00A0) r = " ";
    else if (cp == 0x00B0) r = "";                 // 21°C → 21C
    else if (cp == 0xFE0F || cp == 0x200D) r = ""; // emoji joiners
    while (*r && n + 1 < cap) out[n++] = *r++;
  }
  out[n] = 0;
  return n;
}

// Wrap at `size`. Returns false if a word is wider than a line or the text needs too many lines.
// force = true (last resort at size 1) splits long words and drops what does not fit.
inline bool wrap(const char* s, int size, Layout& L, bool force) {
  const int C = cols(size), R = rows(size);
  L.size = (uint8_t)size; L.lines = 0;
  int len = 0;                                     // characters on the current line
  while (*s) {
    while (*s == ' ') s++;
    if (!*s) break;
    int w = 0;
    while (s[w] && s[w] != ' ') w++;
    if (w > C && !force) return false;
    while (w > 0) {
      const int take = w > C ? C : w;
      if (L.lines == 0 || len + 1 + take > C) {    // start a new line
        if (L.lines == R) return false;
        L.lines++; len = 0;
      } else {
        L.line[L.lines - 1][len++] = ' ';
      }
      memcpy(L.line[L.lines - 1] + len, s, take);
      len += take; s += take; w -= take;
      L.line[L.lines - 1][len] = 0;
    }
  }
  return true;
}

inline Layout fit(const char* utf8) {
  char a[MAX_CHARS + 1];
  toAscii(utf8, a, sizeof a);
  Layout L;
  memset(&L, 0, sizeof L);
  int size = 3;
  while (size > 1 && !wrap(a, size, L, false)) size--;
  if (size == 1) wrap(a, 1, L, true);
  const int h = L.lines ? L.lines * pitch(L.size) - 2 * L.size : 0;
  L.y = (int16_t)(Y0 + (BOX_H - h) / 2);
  return L;
}

}  // namespace note
