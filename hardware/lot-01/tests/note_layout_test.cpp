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
  is("21\xC2\xB0" "C", 3, "21C");
  is("\xD0\x9A\xD0\xBE", 3, "??");                              // Cyrillic: not in the built-in font (FW-10)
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
