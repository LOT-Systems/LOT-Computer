// Fits a note into the 128×128 memory LCD: largest text size at which every word stays whole (Session 08).
// Header-only, C++11, no Arduino types, so tests/note_layout_test.cpp runs it on the host.
#pragma once
#include <stddef.h>
#include <stdint.h>
#include <string.h>
#include "font_extra.h"

namespace note {

// Every character takes one 6×8 px cell, multiplied by the text size.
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

// UTF-8 → one byte per character cell (FW-10, Session 17):
//   0x20…0x7E  ASCII, built-in font
//   0x80…0xAF  accented Latin letters that the built-in font has (code page 437)
//   0xB0…      our own glyphs, font_extra.h: Russian and Ukrainian letters that have no Latin twin, ° and ß
// Letters with a Latin twin (А = A, о = o) use it. An accent the font lacks is dropped (À → A). Emoji are left out.
// Anything else becomes one '?'.
struct Map { uint16_t cp; char out[4]; };

static const Map MAP[] = {
  {0x2026, "..."}, {0x2018, "'"}, {0x2019, "'"}, {0x201A, ","}, {0x201C, "\""}, {0x201D, "\""}, {0x201E, "\""},
  {0x00A0, " "}, {0x202F, " "}, {0x2009, " "}, {0x2212, "-"}, {0x00D7, "x"}, {0x2022, "-"}, {0x2116, "No"},
  {0x20AC, "EUR"}, {0x2192, "->"}, {0x00AD, ""}, {0x200B, ""},
  // Cyrillic letters that look like Latin ones
  {0x0410, "A"}, {0x0412, "B"}, {0x0415, "E"}, {0x041A, "K"}, {0x041C, "M"}, {0x041D, "H"}, {0x041E, "O"}, {0x0420, "P"},
  {0x0421, "C"}, {0x0422, "T"}, {0x0425, "X"}, {0x0406, "I"}, {0x0430, "a"}, {0x0435, "e"}, {0x043E, "o"}, {0x0440, "p"},
  {0x0441, "c"}, {0x0443, "y"}, {0x0445, "x"}, {0x0456, "i"}, {0x0451, "\x89"}, {0x0457, "\x8B"},
  // Latin letters and signs of code page 437
  {0xC7, "\x80"}, {0xFC, "\x81"}, {0xE9, "\x82"}, {0xE2, "\x83"}, {0xE4, "\x84"}, {0xE0, "\x85"}, {0xE5, "\x86"}, {0xE7, "\x87"},
  {0xEA, "\x88"}, {0xEB, "\x89"}, {0xE8, "\x8A"}, {0xEF, "\x8B"}, {0xEE, "\x8C"}, {0xEC, "\x8D"}, {0xC4, "\x8E"}, {0xC5, "\x8F"},
  {0xC9, "\x90"}, {0xE6, "\x91"}, {0xC6, "\x92"}, {0xF4, "\x93"}, {0xF6, "\x94"}, {0xF2, "\x95"}, {0xFB, "\x96"}, {0xF9, "\x97"},
  {0xFF, "\x98"}, {0xD6, "\x99"}, {0xDC, "\x9A"}, {0xA3, "\x9C"}, {0xE1, "\xA0"}, {0xED, "\xA1"}, {0xF3, "\xA2"}, {0xFA, "\xA3"},
  {0xF1, "\xA4"}, {0xD1, "\xA5"}, {0xBF, "\xA8"}, {0xBD, "\xAB"}, {0xBC, "\xAC"}, {0xA1, "\xAD"}, {0xAB, "\xAE"}, {0xBB, "\xAF"},
};

// U+00C0…U+017F without the accent, for letters not in MAP.
static const char BASE[] =
  "AAAAAAACEEEEIIIIDNOOOOOxOUUUUYTsaaaaaaaceeeeiiiidnooooo/ouuuuyty"
  "AaAaAaCcCcCcCcDdDdEeEeEeEeEeGgGgGgGgHhHhIiIiIiIiIiJjJjKkkLlLlLlLlLlNnNnNnnNnOoOoOoOoRrRrRrSsSsSsSsTtTtTtUuUuUuUuUuUuWwYyYZzZzZzs";
static_assert(sizeof BASE == 0x180 - 0xC0 + 1, "one letter per code point");

inline bool isEmoji(uint32_t cp) {
  return cp >= 0x1F000 || (cp >= 0x2600 && cp <= 0x27BF) || (cp >= 0x2300 && cp <= 0x23FF) || (cp >= 0x2B00 && cp <= 0x2BFF) ||
         (cp >= 0xFE00 && cp <= 0xFE0F) || cp == 0x200D || cp == 0x20E3;
}

// Returns nullptr when the character cannot be shown. `one` is scratch space for a single-character result.
inline const char* glyphs(uint32_t cp, char one[2]) {
  for (const Map& m : MAP) if (m.cp == cp) return m.out;
  one[1] = 0;
  for (int i = 0; i < fontx::COUNT; i++) if (fontx::GLYPH[i].cp == cp) { one[0] = (char)(fontx::FIRST + i); return one; }
  if (cp >= 0x2010 && cp <= 0x2015) return "-";
  if (cp >= 0xC0 && cp < 0x180) { one[0] = BASE[cp - 0xC0]; return one; }
  return isEmoji(cp) ? "" : nullptr;
}

inline char glyph(uint32_t cp) { char one[2] = {0, 0}; const char* r = glyphs(cp, one); return r ? *r : 0; }

inline size_t toCells(const char* in, char* out, size_t cap) {
  size_t n = 0;
  bool dropped = false;
  const unsigned char* p = (const unsigned char*)in;
  while (*p && n + 1 < cap) {
    if (*p < 0x80) { out[n++] = *p < 0x20 || *p == 0x7F ? ' ' : (char)*p; p++; continue; }
    uint32_t cp; int extra;
    if ((*p & 0xE0) == 0xC0) { cp = *p & 0x1F; extra = 1; }
    else if ((*p & 0xF0) == 0xE0) { cp = *p & 0x0F; extra = 2; }
    else if ((*p & 0xF8) == 0xF0) { cp = *p & 0x07; extra = 3; }
    else { out[n++] = '?'; p++; continue; }        // stray continuation byte
    p++;
    while (extra && (*p & 0xC0) == 0x80) { cp = (cp << 6) | (*p++ & 0x3F); extra--; }
    if (extra) { out[n++] = '?'; continue; }       // cut-off sequence
    // A letter followed by a separate accent: й and ё typed on a Mac can arrive this way.
    if (cp == 0x0306 && n && out[n - 1] == glyph(0x0438)) { out[n - 1] = glyph(0x0439); continue; }
    if (cp == 0x0306 && n && out[n - 1] == glyph(0x0418)) { out[n - 1] = glyph(0x0419); continue; }
    if (cp >= 0x0300 && cp <= 0x036F) continue;
    char one[2];
    const char* r = glyphs(cp, one);
    if (!r) r = "?";
    if (!*r) dropped = true;
    while (*r && n + 1 < cap) out[n++] = *r++;
  }
  // A note of emoji only must not become an empty screen after a buzz.
  bool blank = true;
  for (size_t i = 0; i < n; i++) blank = blank && out[i] == ' ';
  if (blank && dropped && cap > 1) { out[0] = '?'; n = 1; }
  out[n] = 0;
  return n;
}

// Draws one cell. put(x, y, w, h) fills a black rectangle; builtin(x, y, c, size) draws from the built-in font.
template <class Fill, class Builtin>
inline void drawCell(unsigned char c, int x, int y, int size, Fill put, Builtin builtin) {
  if (c < fontx::FIRST) { builtin(x, y, c, size); return; }
  if (c >= fontx::FIRST + fontx::COUNT) return;
  for (int i = 0; i < 5; i++)
    for (int j = 0; j < 8; j++)
      if (fontx::GLYPH[c - fontx::FIRST].col[i] >> j & 1) put(x + i * size, y + j * size, size, size);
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
  toCells(utf8, a, sizeof a);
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
