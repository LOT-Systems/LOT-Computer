// LOT API connector — device side. Protocol: docs/hardware/05-LOT-API-CONNECTOR.md
#pragma once
#include <Arduino.h>
#include "ota.h"
#include "copy_queue.h"

struct LotMessage {
  bool has = false;
  String id;
  String text;
  String update;             // newer firmware version on the site, or empty (FW-06)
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
  // lastId: the note on screen. It tells the site that a queued note has arrived.
  bool pull(LotMessage& out, bool askAi, const String& lastId);
  int copy(const copyq::Entry& e);   // HTTP status, or below 0 without a connection
  bool telemetry(const LotTelemetry& t);
  bool release(ota::Release& out);
  // Writes the image to the free app slot. True = hash matches the signed release and the slot is set to boot next.
  bool install(const ota::Release& r);
 private:
  int request(const char* method, const char* path, const String& body, String& resp);
  String token_;
};
