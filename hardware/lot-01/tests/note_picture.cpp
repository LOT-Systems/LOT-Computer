// Draws notes exactly as the firmware does, as PGM pictures. Used by tools/note_picture.sh, needs Adafruit's glcdfont.c.
#include <cstdio>
#include <cstdint>
#define PROGMEM
#include "glcdfont.c"
#include "note_layout.h"

int main(int argc, char** argv) {
  const int N = 128, gap = 8, n = argc - 1, W = n * (N + gap) - gap;
  static uint8_t px[128 * (128 + 8) * 16];
  if (n < 1 || n > 16) return 1;
  for (int i = 0; i < W * N; i++) px[i] = i % W % (N + gap) < N ? 200 : 255;
  for (int k = 0; k < n; k++) {
    const note::Layout L = note::fit(argv[k + 1]);
    auto fill = [&](int x, int y, int w, int h) {
      for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) if (i >= 0 && i < N && j >= 0 && j < N) px[j * W + k * (N + gap) + i] = 20;
    };
    auto builtin = [&](int x, int y, unsigned char c, int s) {
      for (int i = 0; i < 5; i++) for (int j = 0; j < 8; j++) if (font[c * 5 + i] >> j & 1) fill(x + i * s, y + j * s, s, s);
    };
    for (int l = 0; l < L.lines; l++) {
      int x = note::X0;
      for (const char* p = L.line[l]; *p; p++, x += 6 * L.size)
        note::drawCell((unsigned char)*p, x, L.y + l * note::pitch(L.size), L.size, fill, builtin);
    }
    int x = note::X0;
    for (const char* p = "LOT"; *p; p++, x += 6) builtin(x, 114, *p, 1);
  }
  printf("P5\n%d %d\n255\n", W, N);
  fwrite(px, 1, W * N, stdout);
}
