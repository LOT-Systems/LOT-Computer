// LOT-01 — 40×40 mm stainless pager for lot-systems.com
// Life cycle per wake:  wake (timer | Copy button) → sense → Wi-Fi → pull/copy → draw → deep sleep.
// The Sharp memory LCD keeps its image with only ~µW of power, so the note stays visible while asleep.
//
// Provisioning (USB-C CDC serial, 115200):
//   wifi <ssid> <password>
//   token lot1_<48 hex>          (from POST /api/devices/pair, or tools/lotctl.py pair)
//   note <text> | buzz | i2c | update | cam | camdump | motion   (bench tests, doc 10)
//   status | reboot | wipe | ship   (ship: arm BQ25120A ship mode off the dock; wakes on next dock, FW-04)

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <Preferences.h>
#include <esp_sleep.h>
#include <sys/time.h>
#include <esp_ota_ops.h>
#include <driver/gpio.h>
#include <Adafruit_SharpMem.h>
#include <bme68xLibrary.h>
#include "config.h"
#include "lot_api.h"
#include "rv3028.h"
#include "bq25120a.h"
#include "note_layout.h"
#include "haptic.h"
#include "copy_queue.h"
#include "ota_key.h"
#include "camera.h"
#include "hm01b0.h"
#include "qr_pair.h"
#include "motion.h"

SET_LOOP_TASK_STACK_SIZE(24 * 1024);   // quirc needs about 10 KB; the default is 8 KB in total

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_MOSI, PIN_LCD_CS, LCD_W, LCD_H);
static Preferences nvs;
static Bme68x bme;
static LotApi api;

RTC_DATA_ATTR static uint32_t bootCount = 0;
RTC_DATA_ATTR static uint32_t nextPollS = DEFAULT_POLL_S;
RTC_DATA_ATTR static uint8_t probationWakes = 0;   // wakes of a new image that has not reached the site yet (FW-06)
RTC_DATA_ATTR static bool lcdDrawn = false;   // false after power-on: the panel memory is undefined until the first refresh
RTC_DATA_ATTR static bool keyHeld = false;    // Copy was still down when we went to sleep: the next key wake is its release
RTC_DATA_ATTR static bool sendsLater = false; // the footer on screen says that a Copy is waiting for Wi-Fi
RTC_DATA_ATTR static uint8_t tapsLeft = motion::TAP_BUDGET;
static motion::Result accState = motion::ERR_BUS;
static bool tapAllowed = false;                // paired, and I²C is up
static uint32_t lastBuzzMs = 0;
static uint8_t draws = 0;                      // notes drawn in this wake
static rv3028::Result rtcState = rv3028::ERR_BUS;
static bq25120a::Status chg = {bq25120a::READY, false, false, 0};
static bq25120a::Result chgState = bq25120a::ERR_BUS;

// ---------------------------------------------------------------- RTC → LCD VCOM (FW-03)
template <uint8_t A>
struct WireBus {   // adapter for rv3028.h / bq25120a.h (one I²C device each)
  bool read(uint8_t r, uint8_t& v) {
    Wire.beginTransmission(A); Wire.write(r);
    if (Wire.endTransmission(false) != 0 || Wire.requestFrom((int)A, 1) != 1) return false;
    v = Wire.read(); return true;
  }
  bool write(uint8_t r, uint8_t v) {
    Wire.beginTransmission(A); Wire.write(r); Wire.write(v); return Wire.endTransmission() == 0;
  }
  void sleepMs(uint32_t ms) { delay(ms); }
};

// The RTC CLKOUT drives EXTCOMIN directly, day and night. GPIO8 sits behind R15 (10k) and must stay an INPUT then: driven
// LOW it would pull against the RTC and burn about 0.17 mA on average.
// One register read per wake (≈0.1 ms); the EEPROM is written only on a unit's first boot.
// Fallback if the RTC does not answer: GPIO8 toggles EXTCOMIN at 1 Hz with LEDC, but only while awake.
static void lcdVcomSetup() {
  WireBus<rv3028::ADDR> bus;
  rtcState = rv3028::ensureClkout1Hz(bus);
  if (rtcState <= rv3028::OK_WRITTEN) {
    pinMode(PIN_LCD_EXTCOMIN, INPUT);
  } else {
    ledcSetup(LEDC_VCOM_CH, 1, 14);             // 1 Hz needs ≥ 9-bit resolution (APB 80 MHz, 18-bit divider)
    ledcAttachPin(PIN_LCD_EXTCOMIN, LEDC_VCOM_CH);
    ledcWrite(LEDC_VCOM_CH, 8192);              // 50 % duty
  }
}

// The RTC also keeps the time (FW-21). The ESP32 clock is lost with a restart and drifts in deep sleep.
static bool timeFromRtc = false;
static void clockFromRtc() {
  WireBus<rv3028::ADDR> bus;
  uint32_t t;
  timeFromRtc = rtcState <= rv3028::OK_WRITTEN && rv3028::readUnix(bus, t) && t >= copyq::CLOCK_SET;
  if (!timeFromRtc) return;              // keep the ESP32 clock: after deep sleep it is still roughly right
  const timeval tv = {(time_t)t, 0};
  settimeofday(&tv, nullptr);
}

static void clockFromSite(uint32_t t) {
  if (t < copyq::CLOCK_SET) return;
  const timeval tv = {(time_t)t, 0};
  settimeofday(&tv, nullptr);
  WireBus<rv3028::ADDR> bus;
  rv3028::setUnix(bus, t);
}

// ---------------------------------------------------------------- pins that must keep their level in deep sleep
// A GPIO floats in deep sleep unless it is held. DISP is the one you can see: when it is LOW the Sharp panel shows an
// all-white screen, so the note would vanish between wakes. The others stop a floating line from running the motor,
// triggering the camera or selecting the LCD.
struct SleepPin { uint8_t pin; uint8_t level; };
static const SleepPin SLEEP_PINS[] = {
  {PIN_LCD_DISP, HIGH},      // keep showing the note
  {PIN_LCD_CS, LOW},         // SCS is active high
  {PIN_HAPTIC, LOW},
  {PIN_HAPTIC_PWM, LOW},
  {PIN_CAM_TRIG, LOW},       // no frames: the camera stays in standby
  {PIN_CHG_CD, LOW},         // charging runs on the dock; on battery the BQ25120A goes to its lowest quiescent current
};

static void releaseSleepPins() {
  for (const SleepPin& p : SLEEP_PINS) {
    pinMode(p.pin, OUTPUT);
    // Same level as while held, so nothing glitches; DISP stays LOW until the first note after power-on.
    digitalWrite(p.pin, p.pin == PIN_LCD_DISP && !lcdDrawn ? LOW : p.level);
    gpio_hold_dis((gpio_num_t)p.pin);
  }
}

static void holdSleepPins() {
  if (rtcState > rv3028::OK_WRITTEN) ledcDetachPin(PIN_LCD_EXTCOMIN);
  pinMode(PIN_LCD_EXTCOMIN, INPUT);  // never held: the RTC owns this line, R6 keeps it low if the RTC is missing
  for (const SleepPin& p : SLEEP_PINS) {
    pinMode(p.pin, OUTPUT);
    digitalWrite(p.pin, p.level);
    gpio_hold_en((gpio_num_t)p.pin);
  }
  gpio_deep_sleep_hold_en();
}

// ---------------------------------------------------------------- display
static void drawNote(const String& text, const String& footer) {
  const note::Layout L = note::fit(text.c_str());   // largest size that keeps words whole
  lcd.begin();
  lcd.setRotation(LCD_ROTATION);
  lcd.clearDisplay();
  lcd.setTextColor(0);         // black on reflective silver-white
  lcd.setTextWrap(false);      // note_layout.h has already wrapped the text
  for (uint8_t i = 0; i < L.lines; i++) {
    int x = note::X0;
    for (const char* p = L.line[i]; *p; p++, x += 6 * L.size)
      note::drawCell((unsigned char)*p, x, L.y + i * note::pitch(L.size), L.size,
                     [](int px, int py, int w, int h) { lcd.fillRect(px, py, w, h, 0); },
                     [](int px, int py, unsigned char c, int size) { lcd.drawChar(px, py, c, 0, 0, size); });
  }
  lcd.setTextSize(1);
  lcd.setCursor(note::X0, 114);
  lcd.print(footer);
  lcd.refresh();
  digitalWrite(PIN_LCD_DISP, HIGH);
  lcdDrawn = true;
  draws++;
}

static void buzz(uint8_t pulses) {
  ledcSetup(LEDC_HAPTIC_CH, haptic::PWM_HZ, haptic::PWM_BITS);
  ledcWrite(LEDC_HAPTIC_CH, haptic::BRAKE);
  ledcAttachPin(PIN_HAPTIC_PWM, LEDC_HAPTIC_CH);
  for (uint8_t i = 0; i < pulses; i++) {
    digitalWrite(PIN_HAPTIC, HIGH); delay(haptic::START_MS);
    ledcWrite(LEDC_HAPTIC_CH, haptic::duty(haptic::DRIVE_MV)); delay(haptic::ON_MS);
    ledcWrite(LEDC_HAPTIC_CH, haptic::BRAKE); delay(haptic::BRAKE_MS);
    digitalWrite(PIN_HAPTIC, LOW); delay(haptic::GAP_MS);
  }
  ledcDetachPin(PIN_HAPTIC_PWM);
  pinMode(PIN_HAPTIC_PWM, OUTPUT); digitalWrite(PIN_HAPTIC_PWM, LOW);
  lastBuzzMs = millis();
}

// ---------------------------------------------------------------- motion sensor (FW-09, rules in motion.h)
// Without an answer from the sensor the device counts as face-up, so a fault never silences it.
static bool lyingFaceDown() {
  WireBus<motion::ADDR> bus;
  motion::Mg a;
  return accState <= motion::OK_WRITTEN && motion::readMg(bus, a) && motion::faceDown(a);
}

// Last thing before sleep: forget taps made while awake, then decide whether the next one may wake us.
static bool tapArmed() {
#if LOT_TAP_WAKE
  if (!tapAllowed || accState > motion::OK_WRITTEN || !tapsLeft) return false;
  if (lastBuzzMs) while (millis() - lastBuzzMs < motion::SETTLE_MS) delay(5);
  WireBus<motion::ADDR> bus;
  motion::clearEvents(bus);
  delay(1);
  return motion::armTap(accState, tapsLeft, digitalRead(PIN_ACC_INT) == HIGH);
#else
  return false;
#endif
}

// Bench: position, then ten seconds of taps.
static void motionTest() {
  WireBus<motion::ADDR> bus;
  accState = motion::begin(bus);
  motion::Mg a = {0, 0, 0};
  const bool got = accState <= motion::OK_WRITTEN && motion::readMg(bus, a);
  Serial.printf("%s motion=%u x=%d y=%d z=%d mg %s\n", got ? "OK" : "ERR", (unsigned)accState, a.x, a.y, a.z,
                motion::faceDown(a) ? "FACE-DOWN" : "not face-down");
  if (!got) return;
  motion::clearEvents(bus);
  for (const uint32_t t0 = millis(); millis() - t0 < 10000; delay(20))
    if (digitalRead(PIN_ACC_INT) == LOW) Serial.printf("double tap, source=0x%02X\n", motion::clearEvents(bus));
  Serial.println("OK motion");
}

// ---------------------------------------------------------------- sensing
static LotTelemetry sense() {
  LotTelemetry t;
  bme.begin(0x76, Wire);
  if (bme.checkStatus() != BME68X_ERROR) {
    bme.setTPH();
    bme.setHeaterProf(300, 100);        // forced mode single scan; BSEC2 IAQ in FW 0.2
    bme.setOpMode(BME68X_FORCED_MODE);
    delayMicroseconds(bme.getMeasDur());
    bme68xData d;
    if (bme.fetchData() && bme.getData(d)) {
      t.t = d.temperature;
      t.h = d.humidity;
      t.p = d.pressure / 100.0f;
    }
  }
  // Battery + charge state: BQ25120A over I²C (FW-04, src/bq25120a.h). Needs /CD HIGH (set in setup()).
  // VBMON is coarse (2 % of 4.20 V steps) but costs no divider leakage. Bit layout confirmed on the dev kit (FW-12).
  WireBus<bq25120a::ADDR> cb;
  chgState = bq25120a::readStatus(cb, chg);
  uint16_t mv;
  if (bq25120a::readBatteryMv(cb, mv) == bq25120a::OK) t.battery = bq25120a::batteryPercent(mv);
  return t;
}

// ---------------------------------------------------------------- network
static bool wifiUp(const String& ssid, const String& pass) {
  if (ssid.isEmpty()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < WIFI_TIMEOUT_MS) delay(50);
  return WiFi.status() == WL_CONNECTED;
}
static bool wifiUp() { return WiFi.status() == WL_CONNECTED || wifiUp(nvs.getString(NVS_SSID, ""), nvs.getString(NVS_PASS, "")); }

static void wifiDown() {
  WiFi.disconnect(true);
  WiFi.mode(WIFI_OFF);
}

// ---------------------------------------------------------------- firmware update (FW-06, rules in ota.h)
#ifndef CONFIG_APP_ROLLBACK_ENABLE
#error "The bootloader must support rollback (FW-06)"
#endif
// Without this, the Arduino core accepts every new image as soon as it starts, before we know that it works.
extern "C" bool verifyRollbackLater() { return true; }

static bool updateOnBattery = false;   // console command "update": bench only, for boards without the charger chip

static bool onProbation() {
  esp_ota_img_states_t st;
  return esp_ota_get_state_partition(esp_ota_get_running_partition(), &st) == ESP_OK && st == ESP_OTA_IMG_PENDING_VERIFY;
}

// Call once per wake, after the site was tried. A crash needs no code here: the bootloader rolls back on any reset.
static void judgeNewImage(bool reachedSite) {
  if (!onProbation()) return;
  if (reachedSite) { esp_ota_mark_app_valid_cancel_rollback(); nvs.remove(NVS_FW_TRY); }
  else if (++probationWakes >= ota::PROBATION_WAKES) esp_ota_mark_app_invalid_rollback_and_reboot();
}

static void maybeUpdate(const String& offered) {
  String tried = nvs.getString(NVS_FW_TRY, "");
  const uint8_t tries = tried.startsWith(offered + ":") ? tried.substring(offered.length() + 1).toInt() : 0;
  const bool docked = (chgState == bq25120a::OK && chg.onDock) || updateOnBattery;
  if (ota::decide(offered.c_str(), LOT_FW_VERSION, docked, tries, OTA_PUBKEY[0] != 0) != ota::GO) return;
  nvs.putString(NVS_FW_TRY, offered + ":" + String(tries + 1));   // before the work, so a crash counts too
  ota::Release r;
  if (!api.release(r) || offered != r.v || !ota::verify(r, OTA_PUBKEY)) return;
  drawNote("Updating.", "KEEP ON DOCK");
  if (api.install(r)) { wifiDown(); ESP.restart(); }
  const String last = nvs.getString(NVS_LAST_TXT, "");
  drawNote(last.length() ? last : "Ready.", "LOT");
}

// ---------------------------------------------------------------- provisioning
static void storeToken(const String& t) {
  if (t != nvs.getString(NVS_TOKEN, "")) {   // maybe another account: it must not receive the old owner's notes
    nvs.remove(NVS_COPYQ); nvs.remove(NVS_LAST_ID); nvs.remove(NVS_LAST_TXT);
  }
  nvs.putString(NVS_TOKEN, t);
}

static const char* cameraOn() {
  WireBus<bq25120a::ADDR> cb;
  // ERR_BUS = no charger chip (dev kit): go on, the camera's own identity check decides.
  if (bq25120a::cameraRail(cb, true) == bq25120a::ERR_VERIFY) return "supply";
  delay(5);
  return camera::begin();
}

static void cameraOff() {
  camera::end();
  WireBus<bq25120a::ADDR> cb;
  bq25120a::cameraRail(cb, false);
}

// Bench: one picture. Prints brightness and what each view reads; dump = the picture itself as hex, for lotctl snap.
static void cameraTest(bool dump) {
  cameraOff();                           // the pairing window may be using it
  const char* err = cameraOn();
  const uint8_t* f = err ? nullptr : camera::grab();
  if (!f) {
    Serial.printf("ERR cam: %s\n", err ? err : "no picture");
  } else if (dump) {
    Serial.printf("PGM %d %d\n", hm01b0::N, hm01b0::N);
    for (int y = 0; y < hm01b0::N; y++) {
      char row[hm01b0::N * 2 + 1];
      for (int x = 0; x < hm01b0::N; x++) snprintf(row + 2 * x, 3, "%02x", f[y * hm01b0::N + x]);
      Serial.println(row);
    }
    Serial.println("OK camdump");
  } else {
    uint32_t sum = 0; uint8_t lo = 255, hi = 0;
    for (int i = 0; i < hm01b0::N * hm01b0::N; i++) { sum += f[i]; lo = min(lo, f[i]); hi = max(hi, f[i]); }
    Serial.printf("OK cam mean=%u min=%u max=%u read=", (unsigned)(sum / (hm01b0::N * hm01b0::N)), lo, hi);
    qrpair::Reader qr;
    PairPayload p;
    const uint32_t t0 = millis();
    if (qr.begin(hm01b0::N)) for (const qrpair::View& v : qrpair::VIEWS) Serial.printf("%u", (unsigned)qr.read(f, v, p));
    Serial.printf(" %u ms stack=%u\n", (unsigned)(millis() - t0), (unsigned)uxTaskGetStackHighWaterMark(nullptr));
  }
  cameraOff();
}

// Handles one console line if there is one.
static bool consoleLine() {
  if (!Serial.available()) return false;
  {
    String line = Serial.readStringUntil('\n');
    line.trim();
    if (line.startsWith("wifi ")) {
      int sp = line.indexOf(' ', 5);
      nvs.putString(NVS_SSID, sp > 0 ? line.substring(5, sp) : line.substring(5));
      nvs.putString(NVS_PASS, sp > 0 ? line.substring(sp + 1) : "");
      Serial.println("OK wifi");
    } else if (line.startsWith("token ")) {
      storeToken(line.substring(6));
      Serial.println("OK token");
    } else if (line == "status") {
      { WireBus<bq25120a::ADDR> cb; chgState = bq25120a::readStatus(cb, chg); }
      Serial.printf("LOT-01 fw=%s boot=%u rtc=%u time=%lu%s chg=%s/%u ssid=%s token=%s\n", LOT_FW_VERSION, bootCount, (unsigned)rtcState,
                    (unsigned long)time(nullptr), timeFromRtc ? "/rtc" : "",
                    bq25120a::label(chg.charge), (unsigned)chgState,
                    nvs.getString(NVS_SSID, "-").c_str(),
                    nvs.getString(NVS_TOKEN, "").isEmpty() ? "missing" : "set");
    } else if (line == "ship") {
      WireBus<bq25120a::ADDR> cb;
      bq25120a::Result r = bq25120a::armShipMode(cb);
      Serial.println(r == bq25120a::OK ? "OK ship (lift off the dock; dock to wake)"
                     : r == bq25120a::ERR_ON_DOCK ? "ERR ship: on dock" : "ERR ship: charger");
    } else if (line.startsWith("note ")) {       // bench: draw without the site
      drawNote(line.substring(5), "TEST"); Serial.println("OK note");
    } else if (line == "buzz") {
      buzz(1); Serial.printf("OK buzz %u mV\n", (unsigned)haptic::outputMv(haptic::duty(haptic::DRIVE_MV)));
    } else if (line == "i2c") {
      for (uint8_t a = 8; a < 0x78; a++) { Wire.beginTransmission(a); if (Wire.endTransmission() == 0) Serial.printf("0x%02X ", a); }
      Serial.println("OK i2c");
    } else if (line == "cam" || line == "camdump") {
      cameraTest(line == "camdump");
    } else if (line == "motion") {
      motionTest();
    } else if (line == "update") {
      updateOnBattery = true; nvs.remove(NVS_FW_TRY); Serial.println(OTA_PUBKEY[0] ? "OK update" : "ERR update: no key in this build");
    } else if (line == "wipe") {
      nvs.clear(); Serial.println("OK wipe");
    } else if (line == "reboot") {
      ESP.restart();
    }
  }
  return true;
}

static void serialConsole(uint32_t windowMs) {
  uint32_t t0 = millis();
  while (millis() - t0 < windowMs) {
    if (consoleLine()) t0 = millis();   // extend window while operator is typing
    else delay(10);
  }
}

// Unpaired device: look for the code on Settings → Devices, and listen to the console, for two minutes.
// Returns with Wi-Fi up when a code was accepted (rules: qrpair::next).
static void pairWindow() {
  drawNote("Pair me.", "HOLD CODE 8 CM AWAY");
  qrpair::Reader qr;
  const char* err = qr.begin(hm01b0::N) ? cameraOn() : "memory";
  bool cam = !err;
  if (err) { Serial.printf("ERR cam: %s\n", err); cameraOff(); }
  PairPayload p, refused;
  bool toldNoWifi = false;
  uint32_t t0 = millis();
  for (int i = 0; millis() - t0 < PAIR_WINDOW_MS; i++) {
    if (consoleLine()) {
      // Set up over the cable: 5 s for a last command, then start working.
      const bool ready = nvs.getString(NVS_TOKEN, "").length() && nvs.getString(NVS_SSID, "").length();
      t0 = millis() - (ready ? PAIR_WINDOW_MS - 5000 : 0);
      if (cam && Serial.available() == 0) { cameraOff(); cam = !cameraOn(); }   // the cam command switches the camera off
      continue;
    }
    const uint8_t* f = cam ? camera::grab() : nullptr;
    if (!f) { delay(10); continue; }
    if (qr.read(f, qrpair::VIEWS[i % qrpair::VIEW_COUNT], p) != qrpair::PAIRED || qrpair::same(p, refused)) continue;
    const qrpair::Step step = qrpair::next(p, nvs.getString(NVS_SSID, "").length() > 0);
    if (step == qrpair::WAIT_FOR_WIFI) {
      if (!toldNoWifi) { drawNote("Add Wi-Fi on the page.", "THEN SHOW THE CODE"); buzz(1); toldNoWifi = true; }
      continue;
    }
    cameraOff();                         // gives back 105 KB before Wi-Fi starts
    cam = false;
    drawNote("Code read.", "TRYING WI-FI");
    buzz(1);
    if (step == qrpair::TRY_NEW_WIFI ? wifiUp(p.ssid.c_str(), p.pass.c_str()) : wifiUp()) {
      if (step == qrpair::TRY_NEW_WIFI) { nvs.putString(NVS_SSID, p.ssid.c_str()); nvs.putString(NVS_PASS, p.pass.c_str()); }
      storeToken(p.token.c_str());
      drawNote("Paired.", "LOT");
      return;
    }
    wifiDown();
    refused = p;                         // do not try the same code again; a corrected one is different
    drawNote("No Wi-Fi. Check the password.", "THEN SHOW THE CODE");
    buzz(3);
    cam = !cameraOn();
    t0 = millis();
  }
  if (cam) cameraOff();
}

// ---------------------------------------------------------------- Copy key (FW-20, rules in copy_queue.h)
static copyq::Queue copies;
static copyq::Key key;
static volatile bool keyPressed = false;       // a press while awake: nothing else would notice it
static String lastId, lastTxt;                 // the note on screen
static const char* copyFooter = nullptr;       // set when a Copy of the note on screen has news to show
static bool notSaved = false;                  // the last press found the queue full; sending the others does not change that

static void onKeyEdge() { if (key.edge(digitalRead(PIN_BUTTON) == LOW, millis())) keyPressed = true; }

static void saveCopies() {
  if (copies.size()) nvs.putBytes(NVS_COPYQ, copies.data(), copies.bytes());
  else nvs.remove(NVS_COPYQ);
}

// Stores the press, then buzzes: one buzz means "safe on the device", three mean "not saved".
static void keepCopy() {
  if (!lastTxt.length()) return;
  char press[20];
  snprintf(press, sizeof press, "c-%08x%08x", (unsigned)esp_random(), (unsigned)esp_random());
  const bool ok = copies.push(press, lastId.c_str(), lastTxt.c_str(), (uint32_t)time(nullptr));
  if (ok) saveCopies();
  notSaved = !ok;
  copyFooter = ok ? "SAVED, SENDS LATER" : "NOT SAVED: 8 WAITING";
  buzz(ok ? 1 : 3);
}

static void takePress() {
  if (!keyPressed) return;
  keyPressed = false;
  keepCopy();
}

// Oldest first. Stops at the first one that has to wait.
static void sendCopies() {
  while (copies.size()) {
    const int http = api.copy(copies.front());
    const copyq::Outcome o = copyq::outcome(http);
    if (o == copyq::RETRY) { if (http == 401 && copyFooter && !notSaved) copyFooter = "NOT PAIRED"; return; }
    copies.pop();
    saveCopies();
    if (copies.size() == 0 && !notSaved && (copyFooter || sendsLater)) copyFooter = o == copyq::SENT ? "COPIED > LOG" : "COPY FAILED";
  }
}

static void showCopyState() {
  if (!copyFooter) return;
  sendsLater = copies.size() > 0 && !notSaved;
  drawNote(lastTxt, copyFooter);
  copyFooter = nullptr;
  notSaved = false;
}

static void goToSleep() {
  bool tap;
  // Read the key first: a press after this line either sets keyPressed or is still down and wakes us at once.
  for (;;) {
    tap = tapArmed();              // can take 0.6 s, so before the key; again after every buzz
    keyHeld = digitalRead(PIN_BUTTON) == LOW;
    if (!keyPressed) break;
    takePress();
    showCopyState();
  }
  // Deep sleep: timer + Copy button. Typical sleep ≈ 10–20 µA system.
  esp_sleep_enable_timer_wakeup((uint64_t)constrain(nextPollS, 60u, 3600u) * 1000000ULL);
  // The wake is on the level, not the edge. A key that stays down would wake the device again and again and fill the
  // Log tab, so then we wait for the release instead.
  esp_sleep_enable_ext0_wakeup((gpio_num_t)PIN_BUTTON, keyHeld ? 1 : 0);
  // Dock: BQ25120A /INT pulses low on a status change. The tap line joins only while it idles high (tapArmed): a low
  // line, such as the sensor's power-on default, would wake the device at once in a loop.
  uint64_t ext1 = 1ULL << PIN_CHG_INT;
  if (tap) ext1 |= 1ULL << PIN_ACC_INT;
  // ANY_LOW is the S3 mode (ALL_LOW is ESP32-only and deprecated); verified by the first CI compile, Session 04.
  esp_sleep_enable_ext1_wakeup(ext1, ESP_EXT1_WAKEUP_ANY_LOW);
  holdSleepPins();
  Serial.flush();
  esp_deep_sleep_start();
}

// ---------------------------------------------------------------- main
void setup() {
  bootCount++;
  Serial.begin(115200);
  nvs.begin(NVS_NS, false);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_ACC_INT, INPUT);
  releaseSleepPins();

  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();
  bool buttonWake = cause == ESP_SLEEP_WAKEUP_EXT0;
  const bool tapWake = cause == ESP_SLEEP_WAKEUP_EXT1 && (esp_sleep_get_ext1_wakeup_status() >> PIN_ACC_INT & 1);
  if (tapWake) tapsLeft = motion::afterTap(tapsLeft);
  if (cause == ESP_SLEEP_WAKEUP_TIMER) tapsLeft = motion::afterTimer(tapsLeft);
  if (buttonWake && keyHeld && digitalRead(PIN_BUTTON) == HIGH) goToSleep();   // only the release of a long press
  attachInterrupt(PIN_BUTTON, onKeyEdge, CHANGE);

  digitalWrite(PIN_CHG_CD, HIGH);    // BQ25120A active-battery mode: I²C on (charger pulls it low on the dock)
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  lcdVcomSetup();                    // FW-03: before the first lcd.refresh()
  clockFromRtc();                    // FW-21: before keepCopy() dates a press
  { WireBus<motion::ADDR> bus; accState = motion::begin(bus); }

  if (cause == ESP_SLEEP_WAKEUP_UNDEFINED) serialConsole(3000); // cold boot: 3 s provisioning window

  String token = nvs.getString(NVS_TOKEN, "");
  if (token.isEmpty()) {
    // A timer wake does nothing: until 0.1.7 an unpaired device stayed awake for 2 minutes out of every 17.
    if (cause != ESP_SLEEP_WAKEUP_TIMER) pairWindow();
    if (nvs.getString(NVS_TOKEN, "").isEmpty()) {
      if (cause != ESP_SLEEP_WAKEUP_TIMER || !lcdDrawn) drawNote("Pair me.", "PRESS COPY TO START");
      keyPressed = false;
      nextPollS = 3600;
      goToSleep();
    }
    nextPollS = DEFAULT_POLL_S;
    buttonWake = false;                // that press started the pairing, it is not a Copy
    keyPressed = false;
  }
  api.begin(nvs.getString(NVS_TOKEN, ""));
  tapAllowed = true;

  lastId = nvs.getString(NVS_LAST_ID, "");
  lastTxt = nvs.getString(NVS_LAST_TXT, "");
  copies.loaded(nvs.getBytes(NVS_COPYQ, copies.data(), copyq::Queue::capacity()));
  if (buttonWake) keepCopy();          // first of all, so the buzz answers the finger
  // A double tap is answered on the screen only: a bag can tap too, and it should not make the device buzz.
  if (tapWake) drawNote(lastTxt.length() ? lastTxt : "Ready.", "CHECKING");
  const uint8_t drawsBefore = draws;

  LotTelemetry tel = sense();
  bool reachedSite = false;
  String update;
  if (wifiUp()) {
    takePress();
    sendCopies();
    api.telemetry(tel);
    LotMessage m;
    if (api.pull(m, LOT_PULL_AI, lastId)) {
      reachedSite = true;
      nextPollS = m.nextPollS;
      update = m.update;
      clockFromSite(m.serverTime);      // dates the presses made offline
      if (m.has && m.id != lastId) {
        takePress();                   // pressed before the new note came: copy the note the finger meant
        lastId = m.id;
        lastTxt = m.text;
        nvs.putString(NVS_LAST_ID, lastId);
        nvs.putString(NVS_LAST_TXT, lastTxt);
        drawNote(lastTxt, "LOT");
        copyFooter = nullptr;
        notSaved = false;
        sendsLater = false;
        const bool onDock = chgState == bq25120a::OK && chg.onDock;
        const uint8_t pulses = motion::pulses(m.priority, lyingFaceDown(), onDock);
        if (pulses) buzz(pulses);      // pager buzz; none when it lies on its face (do not disturb)
      }
      judgeNewImage(true);
    }
    takePress();
    sendCopies();
    showCopyState();
    if (update.length()) maybeUpdate(update);   // restarts on success
    wifiDown();
  } else if (buttonWake && !lastTxt.length()) {
    drawNote("No Wi-Fi", "OFFLINE");
  }
  takePress();
  showCopyState();
  if (tapWake && draws == drawsBefore) {   // nothing new was drawn: say how the check ended
    drawNote(lastTxt.length() ? lastTxt : "Ready.", copies.size() ? "SAVED, SENDS LATER" : reachedSite ? "NO NEW NOTE" : "OFFLINE");
    sendsLater = copies.size() > 0;
  }

  if (!reachedSite) judgeNewImage(false);   // may go back to the previous firmware and restart

  // First wake after power-on with nothing new to show: draw something, or the panel would show random pixels.
  if (!lcdDrawn) drawNote(lastTxt.length() ? lastTxt : "Ready.", "LOT");

  goToSleep();
}

void loop() {}
