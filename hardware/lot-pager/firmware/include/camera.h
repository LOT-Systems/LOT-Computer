#pragma once
// LOT·PAGER camera (requirement 5). OFF by default: compiled in only with -DLOT_CAMERA=1,
// and even then it runs only after the owner opts in on lot-systems.com (Settings → Devices).
// Policy: never streams; one still frame per explicit long-press; frame is sent to the LOT
// API and dropped from RAM. See docs/hardware/LOT-PAGER-08-SENSORS-CAMERA.md §3.
#include <stddef.h>
#include <stdint.h>

#ifndef LOT_CAMERA
#define LOT_CAMERA 0
#endif

// Captures one QVGA JPEG into a PSRAM buffer the caller must free with lot_camera_release().
// Returns false when the camera is compiled out, absent, or fails to start.
bool lot_camera_capture(const uint8_t** jpg, size_t* len);
void lot_camera_release();
