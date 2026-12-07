#include <Arduino.h>
#include "config.h"
#include <WiFi.h>
#include "provision.h"

namespace provision {

static void reply(const char *s) { Serial.print("LOT> "); Serial.println(s); }

void console(Preferences &prefs, uint32_t windowMs) {
  uint32_t t0 = millis();
  String line;
  Serial.println("LOT> SQUARE-01 " LOT_FW_VERSION " ready");
  while (millis() - t0 < windowMs) {
    while (Serial.available()) {
      char c = Serial.read();
      if (c == '\r') continue;
      if (c != '\n') { if (line.length() < 200) line += c; continue; }
      line.trim();
      t0 = millis();  // activity extends the window
      if (line.startsWith("WIFI ")) {
        String rest = line.substring(5);
        int tab = rest.indexOf('\t');
        prefs.putString("ssid", tab < 0 ? rest : rest.substring(0, tab));
        prefs.putString("pass", tab < 0 ? "" : rest.substring(tab + 1));
        reply("OK wifi");
      } else if (line.startsWith("TOKEN ")) {
        String tok = line.substring(6);
        if (!tok.startsWith("lotd_") || tok.length() != 53) reply("ERR token");
        else { prefs.putString("token", tok); reply("OK token"); }
      } else if (line.startsWith("HOST ")) {
        prefs.putString("host", line.substring(5)); reply("OK host");
      } else if (line == "INFO") {
        Serial.printf("LOT> fw=%s ssid=%s token=%s host=%s mac=%s\n", LOT_FW_VERSION,
                      prefs.getString("ssid", "").c_str(),
                      prefs.getString("token", "").length() ? "set" : "none",
                      prefs.getString("host", LOT_API_HOST).c_str(),
                      WiFi.macAddress().c_str());
      } else if (line == "CLEAR") {
        prefs.clear(); reply("OK cleared");
      } else if (line == "DONE") {
        reply("OK bye"); return;
      } else if (line.length()) {
        reply("ERR unknown");
      }
      line = "";
    }
    delay(10);
  }
}

}  // namespace provision
