// LOT·01 — main state machine (see 06-FIRMWARE.md §2)
#include <Arduino.h>
#include <WiFi.h>
#include <Preferences.h>
#include <esp_sleep.h>
#include "config.h"
#include "lot_api.h"
#include "hw.h"
#include "imu.h"
#include "selftest.h"
#include <sys/time.h>

static Preferences nvs;
[[maybe_unused]] RTC_DATA_ATTR static uint32_t g_bootCount = 0;
[[maybe_unused]] RTC_DATA_ATTR static uint32_t g_nextPollS = LOT_DEFAULT_POLL_S;
[[maybe_unused]] RTC_DATA_ATTR static imu::Guard g_guard = {0, 0, 0};  // two-stage pocket guard (S05)

[[maybe_unused]] static uint32_t nowS() { struct timeval tv; gettimeofday(&tv, nullptr); return (uint32_t)tv.tv_sec; }  // RTC keeps it through deep sleep

// Stage 2 of the two-stage wake: the motion event woke us; give the user a short window to double-tap.
[[maybe_unused]] static bool waitTapWindow(uint32_t ms) {
  imu::armTap(true);
  uint32_t t0 = millis();
  bool hit = false;
  while (!hit && millis() - t0 < ms) { hit = imu::wasDoubleTap(imu::clearLatch()); delay(20); }
  return hit;
}

[[maybe_unused]] static bool wifiUp(uint32_t timeoutMs = 6000) {
  if (WiFi.status() == WL_CONNECTED) return true;
  String ssid = nvs.getString("ssid", ""), pass = nvs.getString("pass", "");
  if (!ssid.length()) return false;  // TODO(P1): BLE provisioning (wifi_prov_mgr)
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < timeoutMs) delay(50);
  if (WiFi.status() == WL_CONNECTED) configTime(0, 0, "pool.ntp.org");
  return WiFi.status() == WL_CONNECTED;
}

[[maybe_unused]] static void wifiDown() { WiFi.disconnect(true); WiFi.mode(WIFI_OFF); }

#ifndef LOT_FACTORY  // the factory build has no Wi-Fi, pairing, Copy or sleep
static void doPairing() {
  if (!wifiUp(15000)) { hw::showText("No Wi-Fi", "press Copy to set up"); return; }
  String deviceCode, userCode; uint32_t interval;
  if (!lot::pairStart(deviceCode, userCode, interval)) { hw::showText("Server busy", "retry later"); return; }
  hw::showPairCode(userCode);
  for (int i = 0; i < 120; i++) {           // ~10 min at 5 s
    delay(interval * 1000);
    String token, deviceId;
    int r = lot::pairPoll(deviceCode, token, deviceId);
    if (r == 1) {
      nvs.putString("token", token);
      nvs.putString("device_id", deviceId);
      lot::begin(token);
      hw::buzz(1);
      hw::showText("Paired.", "LOT-01");
      return;
    }
    if (r < 0) break;
  }
  hw::showText("Code expired", "press Copy");
}

static void doPoll() {
  if (!wifiUp()) return;
  LotItem item; uint32_t nextPoll = LOT_DEFAULT_POLL_S;
  if (lot::inbox(nvs.getString("last_id", ""), item, nextPoll)) {
    nvs.putString("last_id", item.id);
    nvs.putString("last_text", item.text);
    hw::buzz(2);
    hw::showText(item.text, String(hw::batteryPct()) + "%");
    lot::ack(item.id);
  }
  g_nextPollS = nextPoll;
  if (g_bootCount % 8 == 0) lot::telemetry(hw::batteryPct(), hw::batteryMv(), WiFi.RSSI(), millis() / 1000);
}

static void doCopy() {
  LotItem item;
  item.id = nvs.getString("last_id", "");
  item.text = nvs.getString("last_text", "");
  if (!item.text.length()) { hw::showText("Nothing to copy"); return; }
  LotEnv env = hw::readEnv();
  if (!wifiUp()) { hw::showText(item.text, "offline - not logged"); return; }
  String logId;
  bool ok = lot::copy(item, env, logId);
  hw::buzz(ok ? 1 : 3);
  hw::showText(item.text, ok ? "Copied to Log" : "Copy failed");
}

static void goToSleep() {
  wifiDown();
  hw::powerDownPeripherals();
  uint64_t sleepS = g_nextPollS;
  bool imuWake = hw::imuOk();
#ifdef LOT_TAP_TWO_STAGE
  imu::armMotionWake();                       // back to stage 1 (12.5 Hz motion → INT1)
  uint32_t now = nowS();
  if (g_guard.suppressUntilS > now) {         // pocket guard: IMU wake off, wake by timer at the end
    imuWake = false;
    if (g_guard.suppressUntilS - now < sleepS) sleepS = g_guard.suppressUntilS - now;
  }
#endif
  esp_sleep_enable_timer_wakeup(sleepS * 1000000ULL);
  esp_sleep_enable_ext1_wakeup((1ULL << PIN_KEY_COPY), ESP_EXT1_WAKEUP_ANY_LOW);
  // IMU wake on a second ext source (ext0): LSM6DSOX INT1, latched, active high
  // (double-tap by default; motion event when built with LOT_TAP_TWO_STAGE).
  if (imuWake) esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_IMU_INT1, 1);
  esp_deep_sleep_start();
}

#endif  // !LOT_FACTORY

#ifdef LOT_FACTORY
// ---- Factory EOL build (-DLOT_FACTORY): no Wi-Fi, no pairing. One JSON line on USB serial. ----
static uint32_t fEdges(uint32_t ms) { hw::showText("Self-test", "RTC 1 Hz..."); return hw::countExtcominEdges(ms); }
static void fPattern(uint8_t ph) { hw::lcdTestPattern(ph); delay(700); }
static bool fTap(uint32_t ms) { hw::showText("Double-tap\nthe glass"); return waitTapWindow(ms); }
static bool fKey(uint32_t ms) {
  hw::showText("Press\nCopy");
  uint32_t t0 = millis();
  while (millis() - t0 < ms) { if (digitalRead(PIN_KEY_COPY) == LOW) return true; delay(10); }
  return false;
}
static bool fQi(uint32_t ms) {
  hw::showText("Place on\ncharger");
  uint32_t t0 = millis();
  while (millis() - t0 < ms) { if (hw::onCharger()) return true; delay(50); }
  return false;
}
static int fMv() { return hw::batteryMv(); }

void setup() {
  Serial.begin(115200);
  pinMode(PIN_KEY_COPY, INPUT_PULLUP);
  hw::begin(true);
  selftest::Probe p = {fEdges, fTap, fKey, fQi, fMv, fPattern};
  selftest::Report r;
  selftest::run(p, r);
  char id[13]; uint64_t mac = ESP.getEfuseMac();
  snprintf(id, sizeof id, "%02X%02X%02X", (uint8_t)(mac >> 24), (uint8_t)(mac >> 32), (uint8_t)(mac >> 40));
  char line[384];
  if (selftest::toJson(r, LOT_FW_VERSION, id, line, sizeof line)) Serial.println(line);
  hw::buzz(r.pass ? 1 : 3);
  hw::showText(r.pass ? "PASS" : "FAIL", String(id) + " " + String(r.failed) + " fail");
}
void loop() { delay(1000); }
#else
void setup() {
  g_bootCount++;
  Serial.begin(115200);
  pinMode(PIN_KEY_COPY, INPUT_PULLUP);
  nvs.begin("lot01", false);
  hw::begin(esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_UNDEFINED);

  String token = nvs.getString("token", "");
  if (!token.length()) { doPairing(); goToSleep(); }
  lot::begin(token);

  switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT1: {             // Copy key
      uint32_t t0 = millis();
      while (digitalRead(PIN_KEY_COPY) == LOW && millis() - t0 < LOT_LONG_PRESS_MS) delay(10);
      if (millis() - t0 >= LOT_LONG_PRESS_MS) hw::showText("Camera", "Phase 2");  // TODO(D-3)
      else doCopy();
      break;
    }
    case ESP_SLEEP_WAKEUP_EXT0:               // double-tap: redraw last message
#ifdef LOT_TAP_TWO_STAGE
      if (!imu::wasMotion(hw::wakeMotionSource())) break;
      if (imu::pocketGuard(g_guard, nowS())) break;        // too many motion wakes: back off
      if (!waitTapWindow(LOT_TAP_WINDOW_MS)) break;         // knock without a double-tap
#else
      if (!imu::wasDoubleTap(hw::wakeTapSource())) break;  // spurious edge: clear + sleep
#endif
      hw::showText(nvs.getString("last_text", "LOT"), String(hw::batteryPct()) + "%");
      break;
    default:                                  // timer or cold boot
      if (hw::onCharger()) g_nextPollS = LOT_MIN_POLL_S;
      doPoll();
      break;
  }
  goToSleep();
}

void loop() {}
#endif  // LOT_FACTORY
