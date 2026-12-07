#pragma once
// Root CA for the LOT API host. Fill in at EVT (see docs/05-FIRMWARE.md §6):
//   openssl s_client -showcerts -connect lot-systems.com:443 </dev/null
// and paste the *root* certificate PEM of the chain here. Keep a second root
// (backup CA) appended so a CDN certificate rotation cannot brick the fleet.
static const char LOT_ROOT_CA[] =
  "-----BEGIN CERTIFICATE-----\n"
  "REPLACE_WITH_ROOT_CA_AT_EVT\n"
  "-----END CERTIFICATE-----\n";
