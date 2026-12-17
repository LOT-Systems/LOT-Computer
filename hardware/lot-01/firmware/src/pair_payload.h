// LOT-01 pairing QR payload parser (FW-07). Pure C++, no Arduino deps, host-testable.
// Format (built by src/client/components/DevicesSettings.tsx → buildPairPayload):
//   LOT1;T:<token>;[S:<ssid>;P:<pass>;]
// In S and P values, '\' ';' ':' are escaped with '\' (Wi-Fi QR convention).
#pragma once
#include <cstring>
#include <string>

struct PairPayload {
  std::string token, ssid, pass;
  bool hasWifi = false;
};

// Returns true and fills `out` when `in` is a valid payload with a lot1_ token.
inline bool parsePairPayload(const char* in, PairPayload& out) {
  out = PairPayload();
  if (!in || std::strncmp(in, "LOT1;", 5) != 0) return false;
  const char* p = in + 5;
  bool gotS = false, gotP = false;
  while (*p) {
    if (!p[0] || !p[1] || p[1] != ':') return false;
    char key = p[0];
    p += 2;
    std::string val;
    while (*p && *p != ';') {
      if (*p == '\\') { ++p; if (!*p) return false; }
      val += *p++;
    }
    if (*p != ';') return false; // every field ends with ';'
    ++p;
    if (key == 'T') out.token = val;
    else if (key == 'S') { out.ssid = val; gotS = true; }
    else if (key == 'P') { out.pass = val; gotP = true; }
    // unknown keys are ignored (forward compatible)
  }
  // token: lot1_ + 48 lowercase hex (TOKEN_RE in device-api.ts)
  if (out.token.size() != 53 || out.token.compare(0, 5, "lot1_") != 0) return false;
  for (size_t i = 5; i < out.token.size(); ++i) {
    char c = out.token[i];
    if (!((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f'))) return false;
  }
  if (gotS != gotP || (gotS && (out.ssid.empty() || out.ssid.size() > 32 || out.pass.size() > 63))) return false;
  out.hasWifi = gotS;
  return true;
}
