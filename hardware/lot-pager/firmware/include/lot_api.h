#pragma once
#include <Arduino.h>
#include "config.h"

#define MAX_PAGES 5

struct Page { char id[40]; char text[PAGE_MAX_CHARS + 4]; };
struct Inbox { Page pages[MAX_PAGES]; int count = 0; uint32_t nextSeconds = POLL_DEFAULT_S; };
struct Telemetry {
  float tempC = NAN, humidity = NAN, pressureHpa = NAN, gasOhm = NAN;
  int batteryPct = -1; bool charging = false; int rssi = 0;
};

// LOT API Connector client — talks to /device-api/v1 with a Bearer device token.
class LotApi {
 public:
  void begin(const String &host, const String &token) { host_ = host; token_ = token; }
  bool hasToken() const { return token_.startsWith("lotd_"); }
  bool inbox(Inbox &out);
  bool ack(const char *const *ids, int n);
  bool copy(const char *pageId, const char *text);
  bool telemetry(const Telemetry &t);
 private:
  int request(const char *method, const char *path, const String &body, String &resp);
  String host_, token_;
};
