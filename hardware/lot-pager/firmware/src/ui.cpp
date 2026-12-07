// Sharp Memory LCD (LS013B7DH03, 128x128, 1-bit, reflective "silver" look).
#include <Arduino.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SharpMem.h>
#include "pins.h"
#include "config.h"
#include "ui.h"

static Adafruit_SharpMem lcd(PIN_LCD_SCK, PIN_LCD_MOSI, PIN_LCD_CS, LCD_W, LCD_H);
static const int BLACK = 0, WHITE = 1;

namespace ui {

void begin() {
  pinMode(PIN_LCD_DISP, OUTPUT);
  digitalWrite(PIN_LCD_DISP, HIGH);
  // EXTCOMIN: 1 Hz VCOM inversion via LEDC while awake.
  ledcSetup(0, 1, 8);              // channel 0, 1 Hz, 8-bit (Arduino-ESP32 2.x API)
  ledcAttachPin(PIN_LCD_EXTCOMIN, 0);
  ledcWrite(0, 128);
  lcd.begin();
  lcd.setRotation(0);
}

static void header(int batteryPct, bool charging) {
  lcd.setTextSize(1);
  lcd.setTextColor(BLACK);
  lcd.setCursor(4, 4);
  lcd.print("LOT");
  char b[12];
  if (batteryPct >= 0) snprintf(b, sizeof(b), "%s%d%%", charging ? "+" : "", batteryPct);
  else snprintf(b, sizeof(b), "%s", charging ? "+" : "");
  lcd.setCursor(LCD_W - 6 * strlen(b) - 4, 4);
  lcd.print(b);
  lcd.drawFastHLine(4, 15, LCD_W - 8, BLACK);
}

// Word-wrap into ≤ 4 lines of 10 chars at size 2, else ≤ 8 lines of 20 at size 1.
static void wrapped(const char *text) {
  int len = strlen(text);
  int size = len <= 40 ? 2 : 1;
  int cols = size == 2 ? 10 : 20;
  int lineH = 8 * size + 4;
  lcd.setTextSize(size);
  int y = 24, i = 0;
  while (i < len && y < LCD_H - lineH) {
    while (text[i] == ' ') i++;
    int end = min(i + cols, len);
    if (end < len) { int sp = end; while (sp > i && text[sp] != ' ') sp--; if (sp > i) end = sp; }
    lcd.setCursor(4, y);
    for (int k = i; k < end; k++) lcd.write(text[k]);
    i = end; y += lineH;
  }
}

void splash(const char *fw) {
  lcd.clearDisplay();
  lcd.setTextColor(BLACK);
  lcd.setTextSize(3); lcd.setCursor(37, 44); lcd.print("LOT");
  lcd.setTextSize(1); lcd.setCursor(4, LCD_H - 12); lcd.print("SQUARE-01 v"); lcd.print(fw);
  lcd.refresh();
}

void page(const char *text, int batteryPct, bool charging) {
  lcd.clearDisplay();
  header(batteryPct, charging);
  wrapped(text);
  lcd.setTextSize(1); lcd.setCursor(4, LCD_H - 12); lcd.print("[ ] copy  hold: clear");
  lcd.refresh();
}

void status(const char *text) { page(text, -1, false); }

void toast(const char *text) {
  lcd.fillRect(0, LCD_H - 16, LCD_W, 16, BLACK);
  lcd.setTextColor(WHITE); lcd.setTextSize(1);
  lcd.setCursor(4, LCD_H - 12); lcd.print(text);
  lcd.setTextColor(BLACK);
  lcd.refresh();
}

void off() {
  lcd.clearDisplay(); lcd.refresh();
  digitalWrite(PIN_LCD_DISP, LOW);
}

}  // namespace ui
