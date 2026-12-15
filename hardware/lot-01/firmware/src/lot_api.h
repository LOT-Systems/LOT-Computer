// LOT API connector — device side. Protocol: docs/hardware/05-LOT-API-CONNECTOR.md
#pragma once
#include <Arduino.h>

struct LotMessage {
  bool has = false;
  String id;
  String text;
  int priority = 0;
  uint32_t nextPollS = 900;
  uint32_t serverTime = 0;
};

struct LotTelemetry {
  float t = NAN, h = NAN, p = NAN, iaq = NAN, battery = NAN;
};

class LotApi {
 public:
  void begin(const String& token) { token_ = token; }
  bool pull(LotMessage& out, bool askAi);
  bool copy(const String& id, const String& text);
  bool telemetry(const LotTelemetry& t);
 private:
  int request(const char* method, const char* path, const String& body, String& resp);
  String token_;
};
