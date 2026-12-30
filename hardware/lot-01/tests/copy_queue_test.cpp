// Host test for the stored Copy presses (FW-20, Session 15).
#include <cstdio>
#include <cstring>
#include <string>
#include "copy_queue.h"
#include "note_layout.h"
using namespace copyq;
static int bad = 0, n = 0;
static void ok(bool c, const char* what) { n++; if (!c) { bad++; std::printf("FAIL %s\n", what); } }

int main() {
  const uint32_t NOW = 1798700000;
  Queue q;
  ok(q.size() == 0 && !q.push("c-1", "n", "", NOW), "an empty note is not stored");
  for (int i = 0; i < MAX; i++) ok(q.push(("c-" + std::to_string(i)).c_str(), "q-12345678", "Coffee time!", NOW + i), "push");
  ok(!q.push("c-9", "n", "x", NOW) && q.size() == MAX, "a full queue refuses, and keeps the old presses");

  // through storage and back, like a power loss between press and Wi-Fi
  static unsigned char nvs[Queue::capacity()];
  const size_t len = q.bytes();
  std::memcpy(nvs, q.data(), len);
  Queue r; std::memcpy(r.data(), nvs, len); r.loaded(len);
  ok(r.size() == MAX && !std::strcmp(r.front().press, "c-0") && r.front().at == NOW, "reload keeps order, id and time");
  r.pop();
  ok(r.size() == MAX - 1 && !std::strcmp(r.front().press, "c-1") && r.front().at == NOW + 1, "oldest leaves first");
  while (r.size()) r.pop();
  r.pop();
  ok(r.size() == 0, "pop on empty is harmless");

  Queue s; std::memcpy(s.data(), nvs, len); s.loaded(len - 1); ok(s.size() == 0, "cut-off block loads as empty");
  std::memcpy(s.data(), nvs, len); static_cast<unsigned char*>(s.data())[0] ^= 1; s.loaded(len);
  ok(s.size() == 0 && s.push("c", "n", "t", NOW) , "other format loads as empty and can be used");
  s.loaded(0); ok(s.size() == 0, "nothing stored loads as empty");
  std::memcpy(s.data(), nvs, len); std::memset(static_cast<unsigned char*>(s.data()) + 4, 0xFF, 4); s.loaded(len);
  ok(s.size() == 0, "impossible count loads as empty");
  std::memcpy(s.data(), nvs, len); std::memset(static_cast<unsigned char*>(s.data()) + 8, 'A', sizeof(Entry)); s.loaded(len);
  ok(std::strlen(s.front().text) == sizeof(Entry::text) - 1, "text without an end is closed");

  Queue c; c.push("c", "n", "t", 1234); ok(c.front().at == 0, "press before the clock was set has no time");
  std::string longest; for (int i = 0; i < 64; i++) longest += "\xE2\x80\xA6";
  Queue u; u.push("c", "n", longest.c_str(), NOW); ok(longest == u.front().text, "64 characters of 3 bytes fit whole");
  longest = "ab" + longest + "\xE2\x80\xA6"; Queue v; v.push("c", "n", longest.c_str(), NOW);
  const std::string cut = v.front().text;
  ok(longest.compare(0, cut.size(), cut) == 0 && (cut.size() - 2) % 3 == 0, "a longer text is cut between characters");

  ok(outcome(200) == SENT && outcome(400) == REFUSED, "saved or refused leaves the queue");
  bool retry = true; for (int h : {-1, -11, 0, 401, 404, 429, 500, 502, 503}) retry &= outcome(h) == RETRY;
  ok(retry, "no connection, a wrong token or a server fault keeps the press");

  Key k; ok(k.edge(true, 500), "press");
  ok(!k.edge(false, 502) && !k.edge(true, 503), "bounce while pressing is one press");
  ok(!k.edge(false, 900) && !k.edge(true, 902) && !k.edge(false, 903), "bounce while releasing is no press");
  ok(k.edge(true, 1100), "a second real press counts");
  Key w; ok(!w.edge(false, 0xFFFFFFF0u) && w.edge(true, 0x40u), "works when the millisecond counter wraps");

  for (const char* f : {"COPIED > LOG", "SAVED, SENDS LATER", "NOT PAIRED", "COPY FAILED", "NOT SAVED: 8 WAITING"})
    ok(std::strlen(f) * 6 <= note::BOX_W, f);
  std::printf("%d of %d copy queue checks pass, %u bytes for %d presses\n", n - bad, n, (unsigned)len, (int)MAX);
  return bad != 0;
}
