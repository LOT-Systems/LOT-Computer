// LOT-01 — 40×40 mm stainless pager for lot-systems.com
// Life cycle per wake:  wake (timer | Copy button) → sense → Wi-Fi → pull/copy → draw → deep sleep.
// The Sharp memory LCD keeps its image with only ~µW of power, so the note stays visible while asleep.
//
// Provisioning (USB-C CDC serial, 115200):
//   wifi <ssid> <password>
//   token lot1_<48 hex>          (from POST /api/devices/pair, or tools/lotctl.py pair)
//   note <text> | buzz | i2c | update   (bench tests, doc 10)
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
  lcd.setTextSize(L.size);
  for (uint8_t i = 0; i < L.lines; i++) {
    lcd.setCursor(note::X0, L.y + i * note::pitch(L.size));
    lcd.print(L.line[i]);
  }
  lcd.setTextSize(1);
  lcd.setCursor(note::X0, 114);
  lcd.print(footer);
  lcd.refresh();
  digitalWrite(PIN_LCD_DISP, HIGH);
  lcdDrawn = true;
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
static bool wifiUp() {
  String ssid = nvs.getString(NVS_SSID, "");
  if (ssid.isEmpty()) return false;
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), nvs.getString(NVS_PASS, "").c_str());
  uint32_t t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < WIFI_TIMEOUT_MS) delay(50);
  return WiFi.status() == WL_CONNECTED;
}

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
static void serialConsole(uint32_t windowMs) {
  uint32_t t0 = millis();
  while (millis() - t0 < windowMs) {
    if (!Serial.available()) { delay(10); continue; }
    String line = Serial.readStringUntil('\n');
    line.trim();
    if (line.startsWith("wifi ")) {
      int sp = line.indexOf(' ', 5);
      nvs.putString(NVS_SSID, sp > 0 ? line.substring(5, sp) : line.substring(5));
      nvs.putString(NVS_PASS, sp > 0 ? line.substring(sp + 1) : "");
      Serial.println("OK wifi");
    } else if (line.startsWith("token ")) {
      const String t = line.substring(6);
      if (t != nvs.getString(NVS_TOKEN, "")) {   // maybe another account: it must not receive the old owner's notes
        nvs.remove(NVS_COPYQ); nvs.remove(NVS_LAST_ID); nvs.remove(NVS_LAST_TXT);
      }
      nvs.putString(NVS_TOKEN, t);
      Serial.println("OK token");
    } else if (line == "status") {
      { WireBus<bq25120a::ADDR> cb; chgState = bq25120a::readStatus(cb, chg); }
      Serial.printf("LOT-01 fw=%s boot=%u rtc=%u chg=%s/%u ssid=%s token=%s\n", LOT_FW_VERSION, bootCount, (unsigned)rtcState,
                    bq25120a::label(chg.charge), (unsigned)chgState,
                    nvs.getString(NVS_SSID, "-").c_str(),
                    nvs.getString(NVS_TOKEN, "").isEmpty() ? "missing" : "set");
    } else if (line == "ship") {
      WireBus<bq25120a::ADDR> cb;
      bq25120a::Result r = bq25120a::armShipMode(cb);
      Serial.println(r == bq25120a::OK ? "OK ship (lift off the dock; dock to wake)"
                     : r == bq25120a::ERR_ON_DOCK ? "ERR ship: on dock" : "ERR ship: charger");
    } else if (line.startsWith("note ")) {       // bench: draw without the site
      drawNote(line.substring(5, 5 + MSG_MAX), "TEST"); Serial.println("OK note");
    } else if (line == "buzz") {
      buzz(1); Serial.printf("OK buzz %u mV\n", (unsigned)haptic::outputMv(haptic::duty(haptic::DRIVE_MV)));
    } else if (line == "i2c") {
      for (uint8_t a = 8; a < 0x78; a++) { Wire.beginTransmission(a); if (Wire.endTransmission() == 0) Serial.printf("0x%02X ", a); }
      Serial.println("OK i2c");
    } else if (line == "update") {
      updateOnBattery = true; nvs.remove(NVS_FW_TRY); Serial.println(OTA_PUBKEY[0] ? "OK update" : "ERR update: no key in this build");
    } else if (line == "wipe") {
      nvs.clear(); Serial.println("OK wipe");
    } else if (line == "reboot") {
      ESP.restart();
    }
    t0 = millis(); // extend window while operator is typing
  }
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
  // Read the key first: a press after this line either sets keyPressed or is still down and wakes us at once.
  for (;;) {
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
  // Dock: BQ25120A /INT pulses low on a status change. Tap wake (LIS2DUX12 INT1) joins the mask only
  // once FW-09 sets INT1 active-low: its power-on default is push-pull active-high, idle LOW, which
  // would wake the device at once in a loop.
  uint64_t ext1 = 1ULL << PIN_CHG_INT;
#if LOT_TAP_WAKE
  ext1 |= 1ULL << PIN_ACC_INT;
#endif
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
  releaseSleepPins();

  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();
  bool buttonWake = cause == ESP_SLEEP_WAKEUP_EXT0;
  if (buttonWake && keyHeld && digitalRead(PIN_BUTTON) == HIGH) goToSleep();   // only the release of a long press
  attachInterrupt(PIN_BUTTON, onKeyEdge, CHANGE);

  digitalWrite(PIN_CHG_CD, HIGH);    // BQ25120A active-battery mode: I²C on (charger pulls it low on the dock)
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  lcdVcomSetup();                    // FW-03: before the first lcd.refresh()

  if (cause == ESP_SLEEP_WAKEUP_UNDEFINED) serialConsole(3000); // cold boot: 3 s provisioning window

  String token = nvs.getString(NVS_TOKEN, "");
  if (token.isEmpty()) {
    drawNote("Pair me.", "lot-systems.com");
    serialConsole(120000);
  }
  api.begin(nvs.getString(NVS_TOKEN, ""));

  lastId = nvs.getString(NVS_LAST_ID, "");
  lastTxt = nvs.getString(NVS_LAST_TXT, "");
  copies.loaded(nvs.getBytes(NVS_COPYQ, copies.data(), copyq::Queue::capacity()));
  if (buttonWake) keepCopy();          // first of all, so the buzz answers the finger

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
      if (m.serverTime >= copyq::CLOCK_SET) {   // the clock runs on in deep sleep; it dates presses made offline
        const timeval tv = {(time_t)m.serverTime, 0};
        settimeofday(&tv, nullptr);
      }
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
        buzz(m.priority >= 2 ? 2 : 1);  // pager buzz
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

  if (!reachedSite) judgeNewImage(false);   // may go back to the previous firmware and restart

  // First wake after power-on with nothing new to show: draw something, or the panel would show random pixels.
  if (!lcdDrawn) drawNote(lastTxt.length() ? lastTxt : "Ready.", "LOT");

  goToSleep();
}

void loop() {}
