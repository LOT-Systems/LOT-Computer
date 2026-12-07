#pragma once
namespace ui {
void begin();
void splash(const char *fw);
void page(const char *text, int batteryPct, bool charging);
void status(const char *text);
void toast(const char *text);
void off();
}
