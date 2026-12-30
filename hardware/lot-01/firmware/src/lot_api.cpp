#include "lot_api.h"
#include "config.h"
#include "ca.h"
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Update.h>

// FW-SEC-01 (Session 02): TLS verifies against pinned root CAs in ca.h
// (ISRG Root X1/X2 for Let's Encrypt, USERTrust RSA for the ZeroSSL fallback).
// Build with -DLOT_TLS_INSECURE=1 only for bench bring-up against a self-signed staging host.

static bool open(HTTPClient& http, WiFiClientSecure& client, const String& token, const char* path) {
#if defined(LOT_TLS_INSECURE) && LOT_TLS_INSECURE
  client.setInsecure();
#else
  client.setCACert(LOT_ROOT_CA);
#endif
  http.setTimeout(HTTP_TIMEOUT_MS);
  if (!http.begin(client, String("https://") + LOT_HOST + LOT_API_BASE + path)) return false;
  http.addHeader("Authorization", "Bearer " + token);
  http.addHeader("User-Agent", "LOT-01/" LOT_FW_VERSION);   // tools/fw_release.py looks for this text in the image
  return true;
}

int LotApi::request(const char* method, const char* path, const String& body, String& resp) {
  WiFiClientSecure client;
  HTTPClient http;
  if (!open(http, client, token_, path)) return -1;
  int code;
  if (strcmp(method, "GET") == 0) {
    code = http.GET();
  } else {
    http.addHeader("Content-Type", "application/json");
    code = http.POST(body);
  }
  if (code > 0) resp = http.getString();
  http.end();
  return code;
}

bool LotApi::pull(LotMessage& out, bool askAi, const String& lastId) {
  String resp;
  String path = String(askAi ? "/pull?ai=1&last=" : "/pull?last=") + lastId;   // ids are [A-Za-z0-9-], no escaping needed
  int code = request("GET", path.c_str(), "", resp);
  if (code != 200) return false;
  JsonDocument doc;
  if (deserializeJson(doc, resp)) return false;
  out.serverTime = doc["s"] | 0;
  out.nextPollS = doc["n"] | DEFAULT_POLL_S;
  out.update = (const char*)(doc["u"] | "");
  if (doc["m"].is<JsonObject>()) {
    out.has = true;
    out.id = (const char*)(doc["m"]["id"] | "");
    out.text = (const char*)(doc["m"]["t"] | "");
    out.priority = doc["m"]["p"] | 0;
  }
  return true;
}

int LotApi::copy(const copyq::Entry& e) {
  JsonDocument doc;
  doc["id"] = e.note;
  doc["t"] = e.text;
  doc["c"] = e.press;
  if (e.at) doc["at"] = e.at;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/copy", body, resp);
}

bool LotApi::telemetry(const LotTelemetry& t) {
  JsonDocument doc;
  if (!isnan(t.t)) doc["t"] = t.t;
  if (!isnan(t.h)) doc["h"] = t.h;
  if (!isnan(t.p)) doc["p"] = t.p;
  if (!isnan(t.iaq)) doc["iaq"] = t.iaq;
  if (!isnan(t.battery)) doc["b"] = t.battery;
  doc["fw"] = LOT_FW_VERSION;
  String body, resp;
  serializeJson(doc, body);
  return request("POST", "/telemetry", body, resp) == 200;
}

// ---------------------------------------------------------------- firmware update (FW-06, rules in ota.h)
bool LotApi::release(ota::Release& out) {
  String resp;
  if (request("GET", "/fw", "", resp) != 200) return false;
  JsonDocument doc;
  if (deserializeJson(doc, resp)) return false;
  out.size = doc["size"] | 0u;
  // strlcpy cuts a field that is too long; the signature check then fails, which is what we want.
  strlcpy(out.v, doc["v"] | "", sizeof out.v);
  strlcpy(out.sha, doc["sha"] | "", sizeof out.sha);
  strlcpy(out.sig, doc["sig"] | "", sizeof out.sig);
  return out.size > 0;
}

bool LotApi::install(const ota::Release& r) {
  WiFiClientSecure client;
  HTTPClient http;
  if (!open(http, client, token_, "/fw/bin")) return false;
  if (http.GET() != 200 || http.getSize() != (int)r.size || !Update.begin(r.size, U_FLASH)) { http.end(); return false; }

  mbedtls_md_context_t md;
  mbedtls_md_init(&md);
  bool ok = mbedtls_md_setup(&md, mbedtls_md_info_from_type(MBEDTLS_MD_SHA256), 0) == 0 && mbedtls_md_starts(&md) == 0;
  static uint8_t buf[2048];
  WiFiClient* in = http.getStreamPtr();
  uint32_t got = 0, start = millis(), lastData = start;
  while (ok && got < r.size) {
    const size_t want = min((uint32_t)sizeof buf, r.size - got);
    const int n = in->available() ? in->read(buf, want) : 0;
    if (n > 0) {
      ok = mbedtls_md_update(&md, buf, n) == 0 && Update.write(buf, n) == (size_t)n;
      got += n;
      lastData = millis();
    } else {
      if (millis() - lastData > ota::STALL_MS) ok = false;
      delay(2);
    }
    if (millis() - start > ota::TOTAL_MS) ok = false;
  }
  uint8_t have[32], want[32];
  ok = ok && mbedtls_md_finish(&md, have) == 0 && ota::unhex(r.sha, want, sizeof want) == sizeof want &&
       memcmp(have, want, sizeof have) == 0;
  mbedtls_md_free(&md);
  http.end();
  if (!ok) { Update.abort(); return false; }   // the slot stays unbootable: Update holds back its first bytes until end()
  return Update.end();
}
