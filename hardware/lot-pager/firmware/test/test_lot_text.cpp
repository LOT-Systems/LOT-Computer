// Host unit test for lot_text.h. Build: g++ -std=c++17 -Wall -Wextra -Iinclude test/test_lot_text.cpp
#include <cstdio>
#include <cstring>
#include "lot_text.h"

static int fails = 0;
static void expect(bool ok, const char* what) {
  printf("%s  %s\n", ok ? "PASS" : "FAIL", what);
  if (!ok) ++fails;
}

int main() {
  char o[LOT_ROWS][LOT_COLS + 1];

  int n = lot_wrap("Coffee time!", o);
  expect(n == 2 && !strcmp(o[0], "Coffee") && !strcmp(o[1], "time!"), "Coffee time! -> 2 lines, no mid-word break");

  n = lot_wrap("Water. Stand up. Look far.", o);
  expect(n == 3 && !strcmp(o[0], "Water."), "rhythm line wraps on spaces");
  for (int r = 0; r < n; ++r) expect(strlen(o[r]) <= LOT_COLS, "line within 10 cols");

  n = lot_wrap("Supercalifragilistic", o);
  expect(n == 2 && !strcmp(o[0], "Supercalif"), "long word is hard-split");

  // 48-char server maximum always fits in 6 lines.
  n = lot_wrap("Breathe in for four, hold for four, out for six.", o);
  expect(n <= LOT_ROWS && strstr(o[n - 1], "..") == nullptr, "48-char line fits without overflow mark");

  n = lot_wrap("Air is heavy\xE2\x80\xA6 open \xC2\xB7 window", o);
  expect(strstr(o[1], "..") != nullptr || strstr(o[0], "..") != nullptr, "UTF-8 ellipsis -> ..");
  bool ascii = true;
  for (int r = 0; r < n; ++r) for (const char* p = o[r]; *p; ++p) if ((unsigned char)*p >= 0x80) ascii = false;
  expect(ascii, "output is pure ASCII for the GFX font");

  n = lot_wrap("one two three four five six seven eight nine ten eleven twelve thirteen", o);
  expect(n == LOT_ROWS && strstr(o[LOT_ROWS - 1], "..") != nullptr, "overflow marks the last line");

  n = lot_wrap("   ", o);
  expect(n == 0, "blank input -> 0 lines");

  printf("%s (%d failures)\n", fails ? "RED" : "GREEN", fails);
  return fails ? 1 : 0;
}
