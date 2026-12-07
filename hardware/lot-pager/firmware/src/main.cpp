// LOT Pager (SQUARE-01) — main firmware
// LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
//
// Behaviour
//   • Wakes every N minutes (server-controlled), polls the LOT API Connector.
//   • New page  → buzz + show on the memory LCD, ack to server.
//   • Button short press → "Copy": the page is written to the user's Log tab.
//   • Button long press  → dismiss page, display off, deep sleep.
//   • Every few polls: BME688 weather + battery telemetry.
//   • USB serial console for provisioning (Wi-Fi + device token): see provision.cpp.

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <Preferences.h>
#include <esp_sleep.h>

#include "config.h"
#include "pins.h"
#include "lot_api.h"
#include "ui.h"
#include "sensors.h"
#include "provision.h"

RTC_DATA_ATTR static uint32_t bootCount = 0;
RTC_DATA_ATTR static uint32_t pollSeconds = POLL_DEFAULT_S;
RTC_DATA_ATTR static char lastPageId[40] = {0};
RTC_DATA_ATTR static char lastPageText[PAGE_MAX_CHARS + 4] = {0};

static Preferences prefs;
static LotApi api;

static bool wifiConnect(uint32_t timeoutMs = 10000) {
  String ssid = prefs.getString("ssid", "");
  String pass = prefs.getString("pass", "");
  if (!ssid.length()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < timeoutMs) delay(50);
  return WiFi.status() == WL_CONNECTED;
}

static void wifiOff() {
  WiFi.disconnect(true);
  WiFi.mode(WIFI_OFF);
}

static void buzz(int pulses) {
  for (int i = 0; i < pulses; i++) {
    digitalWrite(PIN_HAPTIC, HIGH); delay(120);
    digitalWrite(PIN_HAPTIC, LOW);  delay(120);
  }
}

// Returns: 0 = no press, 1 = short, 2 = long
static int readButton(uint32_t waitMs) {
  uint32_t t0 = millis();
  while (millis() - t0 < waitMs) {
    if (digitalRead(PIN_BUTTON) == LOW) {
      uint32_t p0 = millis();
      while (digitalRead(PIN_BUTTON) == LOW) {
        if (millis() - p0 > LONG_PRESS_MS) { while (digitalRead(PIN_BUTTON) == LOW) delay(10); return 2; }
        delay(10);
      }
      if (millis() - p0 > 30) return 1;  // debounce
    }
    delay(10);
  }
  return 0;
}

static void doCopy() {
  if (!lastPageText[0]) { ui::toast("Nothing to copy"); return; }
  ui::toast("Copying...");
  if (!wifiConnect()) { ui::toast("No Wi-Fi"); return; }
  bool ok = api.copy(lastPageId, lastPageText);
  wifiOff();
  ui::toast(ok ? "Copied to Log" : "Copy failed");
  if (ok) buzz(1);
}

static void pollOnce() {
  if (!wifiConnect()) { ui::status("No Wi-Fi"); return; }

  if (bootCount % TELEMETRY_EVERY_N == 0) {
    Telemetry t = sensors::read();
    t.rssi = WiFi.RSSI();
    api.telemetry(t);
  }

  Inbox inbox;
  if (api.inbox(inbox)) {
    pollSeconds = constrain(inbox.nextSeconds, POLL_MIN_S, POLL_MAX_S);
    if (inbox.count > 0) {
      const Page &p = inbox.pages[inbox.count - 1];  // newest wins the screen
      strlcpy(lastPageId, p.id, sizeof(lastPageId));
      strlcpy(lastPageText, p.text, sizeof(lastPageText));
      const char *ids[MAX_PAGES];
      for (int i = 0; i < inbox.count; i++) ids[i] = inbox.pages[i].id;
      api.ack(ids, inbox.count);
    }
  }
  wifiOff();
}

static void goToSleep(bool keepPage) {
  if (!keepPage) ui::off();
  esp_sleep_enable_timer_wakeup((uint64_t)pollSeconds * 1000000ULL);
  esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_BUTTON, 0);
  Serial.flush();
  esp_deep_sleep_start();
}

void setup() {
  bootCount++;
  Serial.begin(115200);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_HAPTIC, OUTPUT);
  pinMode(PIN_CHG_N, INPUT_PULLUP);
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL, 400000);

  prefs.begin("lot", false);
  api.begin(prefs.getString("host", LOT_API_HOST), prefs.getString("token", ""));
  ui::begin();
  sensors::begin();

  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();

  // First boot or USB attached: open the provisioning console for a few seconds.
  if (cause == ESP_SLEEP_WAKEUP_UNDEFINED) {
    ui::splash(LOT_FW_VERSION);
    provision::console(prefs, 8000);
    api.begin(prefs.getString("host", LOT_API_HOST), prefs.getString("token", ""));
  }

  if (!api.hasToken()) {
    ui::status("Pair at lot-systems.com");
    provision::console(prefs, 60000);
    goToSleep(false);
  }

  if (cause == ESP_SLEEP_WAKEUP_EXT0) {
    // Button woke us: show last page, then act on the press.
    ui::page(lastPageText[0] ? lastPageText : "No new pages", sensors::batteryPct(), digitalRead(PIN_CHG_N) == LOW);
    int press = readButton(PAGE_SHOW_MS);
    if (press == 1) doCopy();
    if (press == 2) { lastPageText[0] = 0; lastPageId[0] = 0; ui::toast("Dismissed"); delay(600); goToSleep(false); }
    goToSleep(lastPageText[0] != 0);
  }

  // Timer wake (or first boot): poll the LOT site.
  char before[sizeof(lastPageId)];
  strlcpy(before, lastPageId, sizeof(before));
  pollOnce();
  if (lastPageId[0] && strcmp(before, lastPageId) != 0) {
    ui::page(lastPageText, sensors::batteryPct(), digitalRead(PIN_CHG_N) == LOW);
    buzz(2);
    int press = readButton(PAGE_SHOW_MS);
    if (press == 1) doCopy();
    if (press == 2) { lastPageText[0] = 0; lastPageId[0] = 0; goToSleep(false); }
  }
  goToSleep(lastPageText[0] != 0);
}

void loop() {
  // Never reached: every path ends in deep sleep.
}
