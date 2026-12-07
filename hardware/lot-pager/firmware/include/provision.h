#pragma once
#include <Preferences.h>
namespace provision {
// USB-serial console. Commands (one per line):
//   WIFI <ssid>\t<password>   TOKEN lotd_...   HOST https://...   INFO   CLEAR   DONE
void console(Preferences &prefs, uint32_t windowMs);
}
