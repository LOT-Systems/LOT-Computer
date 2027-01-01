// Host test for firmware/src/note_layout.h. Prints each layout so the wrapping can be read in the CI log.
#include <cstdio>
#include <string>
#include "note_layout.h"

static int fails = 0;
static void ok(bool c, const char* what) { printf("%s %s\n", c ? "ok  " : "FAIL", what); fails += !c; }
static std::string flat(const note::Layout& L) {
  std::string s;
  for (int i = 0; i < L.lines; i++) { if (i) s += "|"; s += L.line[i]; }
  return s;
}
static std::string cells(const std::string& utf8) {
  char b[256];
  note::toCells(utf8.c_str(), b, sizeof b);
  return b;
}
static bool inBox(const note::Layout& L) {
  if (L.lines > note::MAX_LINES || L.y < note::Y0) return false;
  for (int i = 0; i < L.lines; i++) if ((int)strlen(L.line[i]) * 6 * L.size > note::BOX_W) return false;
  return L.lines == 0 || L.y + L.lines * note::pitch(L.size) - 2 * L.size <= note::Y0 + note::BOX_H;
}
static void is(const char* in, int size, const char* want) {
  note::Layout L = note::fit(in);
  std::string got = flat(L);
  bool c = got == want && L.size == size && inBox(L);
  printf("%s \"%s\" -> size %d \"%s\"\n", c ? "ok  " : "FAIL", in, L.size, got.c_str());
  fails += !c;
}

int main() {
  is("Coffee time!", 3, "Coffee|time!");                       // the brief's own example; 0.1.2 drew "Coffee tim / e!"
  is("Pair me.", 3, "Pair|me.");
  is("Hydrate.", 2, "Hydrate.");                               // 8 letters: too wide at size 3
  is("Take a walk before the meeting", 2, "Take a|walk|before the|meeting");
  is("", 3, "");
  is("   ", 3, "");
  is("Rain at 5\xE2\x80\xA6", 3, "Rain|at|5...");              // server ellipsis
  is("Don\xE2\x80\x99t rush \xE2\x80\x94 rest", 3, "Don't|rush -|rest");
  // FW-10. want() turns UTF-8 into the cells the screen gets; each letter must be one cell, never '?'.
  is("21°C", 3, cells("21°C").c_str());
  is("Время кофе!", 3, (cells("Время") + "|" + cells("кофе!")).c_str());
  is("Сухой воздух. Выпейте воды.", 2, (cells("Сухой") + "|" + cells("воздух.") + "|" + cells("Выпейте") + "|" + cells("воды.")).c_str());
  is("Coffee time! ☕️", 3, "Coffee|time!");
  is("☕", 3, "?");                                               // never an empty screen after a buzz
  is("日本", 3, "??");
  const std::string letters = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюяІЇЄҐіїєґ";
  ok(cells(letters).size() == letters.size() / 2 && cells(letters).find('?') == std::string::npos, "all 74 Russian and Ukrainian letters: one cell each");
  ok(cells("\xD0\xB8\xCC\x86\xD0\x98\xCC\x86\xD0\xB5\xCC\x88") == cells("йЙе"), "й from two code points; other loose accents dropped");
  bool distinct = true;
  for (size_t i = 0; i < letters.size(); i += 2) for (size_t j = 0; j < i; j += 2) {
    const std::string a = letters.substr(i, 2), b = letters.substr(j, 2);
    if (cells(a) == cells(b)) { distinct = false; printf("  same cell: %s %s\n", a.c_str(), b.c_str()); }
  }
  ok(distinct, "no two of them share a cell");
  bool latin = true;
  for (int cp = 0xC0; cp < 0x180; cp++) {
    const char u[3] = {char(0xC0 | cp >> 6), char(0x80 | (cp & 63)), 0};
    const std::string c = cells(u);
    latin = latin && c.size() == 1 && c != "?";
  }
  ok(latin, "192 accented Latin letters: one cell each");
  ok(cells("Żółć À Š") == "Z\xA2lc A S", "accent dropped where the font has none");
  int px = 0, out = 0;
  for (const char c : cells("Щ")) note::drawCell((unsigned char)c, 10, 20, 3, [&](int x, int y, int w, int h) {
    px += w * h; out += x < 10 || y < 20 || x + w > 25 || y + h > 44; }, [&](int, int, unsigned char, int) { out++; });
  ok(px == 9 * 24 && !out, "own glyph is drawn in full and inside its cell");
  is("bad\xE2\x80", 3, "bad?");                                 // truncated UTF-8 must not read past the end
  is("Supercalifragilisticexpialidocious", 1, "Supercalifragilistic|expialidocious");

  // Every length up to the server's 64-character limit, every word length: nothing lost, nothing outside the box.
  bool all = true;
  for (int n = 1; n <= 64; n++)
    for (int w = 1; w <= 64; w++) {
      std::string s, glued, got;
      for (int i = 0; i < n; i++) s += (i % (w + 1) == w && i + 1 < n) ? ' ' : char('a' + i % 26);
      for (char c : s) if (c != ' ') glued += c;
      note::Layout L = note::fit(s.c_str());
      for (int i = 0; i < L.lines; i++) for (const char* p = L.line[i]; *p; p++) if (*p != ' ') got += *p;
      if (got != glued || !inBox(L)) { all = false; printf("  lost or outside: n=%d w=%d\n", n, w); }
    }
  ok(all, "4096 generated notes of 1-64 characters: no text lost, all inside the box");
  std::string big(500, 'x');
  ok(inBox(note::fit(big.c_str())), "oversized input stays inside the box");
  printf("%d failures\n", fails);
  return fails ? 1 : 0;
}
