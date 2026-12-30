// Copy presses that have not reached the site yet (FW-20, Session 15). Plain C++11, tested in tests/copy_queue_test.cpp.
//
// Every press is stored first and sent second, so no Wi-Fi, a lost reply or a restart cannot lose it. Each press has its
// own id: when the site did save it but the reply was lost, the second try is recognised and not logged twice.
#pragma once
#include <stddef.h>
#include <stdint.h>
#include <string.h>

namespace copyq {

enum { MAX = 8 };                                  // about 2.1 KB in NVS
constexpr uint32_t CLOCK_SET = 1767225600;         // 2026-01-01: an earlier clock was never set by the site

struct Entry {
  uint32_t at;                                     // unix time of the press, 0 = clock was not set
  char press[20];                                  // id of this press
  char note[44];                                   // id of the note (the site keeps 40 characters)
  char text[196];                                  // 64 characters, at most 3 bytes each
};

// Copies at most cap - 1 bytes and never cuts a UTF-8 character in half.
inline void copyText(char* out, size_t cap, const char* in) {
  size_t n = strlen(in);
  if (n >= cap) {
    n = cap - 1;
    while (n && ((unsigned char)in[n] & 0xC0) == 0x80) n--;
  }
  memcpy(out, in, n);
  memset(out + n, 0, cap - n);
}

class Queue {
 public:
  bool push(const char* press, const char* note, const char* text, uint32_t now) {
    if (d_.count >= MAX || !*text) return false;
    Entry& e = d_.e[d_.count++];
    e.at = now >= CLOCK_SET ? now : 0;
    copyText(e.press, sizeof e.press, press);
    copyText(e.note, sizeof e.note, note);
    copyText(e.text, sizeof e.text, text);
    return true;
  }
  const Entry& front() const { return d_.e[0]; }
  void pop() {
    if (!d_.count) return;
    memmove(d_.e, d_.e + 1, --d_.count * sizeof(Entry));
  }
  uint32_t size() const { return d_.count; }

  // Storage: one block, only as long as needed. Anything that does not look right loads as an empty queue.
  void* data() { return &d_; }
  size_t bytes() const { return offsetof(Data, e) + d_.count * sizeof(Entry); }
  static constexpr size_t capacity() { return sizeof(Data); }
  void loaded(size_t len) {
    if (len < offsetof(Data, e) || d_.format != FORMAT || d_.count > MAX || len != bytes()) { d_ = Data(); return; }
    for (uint32_t i = 0; i < d_.count; i++) {
      Entry& e = d_.e[i];
      e.press[sizeof e.press - 1] = e.note[sizeof e.note - 1] = e.text[sizeof e.text - 1] = 0;
    }
  }

 private:
  static constexpr uint32_t FORMAT = 0x43510000u | sizeof(Entry);   // changes when the entry layout changes
  struct Data {
    uint32_t format;
    uint32_t count;
    Entry e[MAX];
    Data() : format(FORMAT), count(0) { memset(e, 0, sizeof e); }
  } d_;
};

enum Outcome { SENT, REFUSED, RETRY };

// REFUSED: the site will never take this entry, so drop it, or it would block the ones behind it.
// 401 is a RETRY: the entry stays until the unit is paired again. A new token empties the queue (main.cpp).
inline Outcome outcome(int http) {
  if (http == 200) return SENT;
  return http == 400 || http == 413 || http == 422 ? REFUSED : RETRY;
}

// Tells presses from contact bounce. Feed every edge; true = a new press.
class Key {
 public:
  bool edge(bool down, uint32_t ms) {
    const bool press = down && ms - last_ >= SETTLE_MS;
    last_ = ms;
    return press;
  }
 private:
  enum { SETTLE_MS = 30 };
  uint32_t last_ = 0;
};

}  // namespace copyq
