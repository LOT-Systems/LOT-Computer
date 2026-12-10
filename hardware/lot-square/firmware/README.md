# LOT Square firmware (ESP-IDF v5.x)

**Status: Session 1 skeleton.** It has not been compiled or flashed. Driver functions are stubs.
Design: `docs/hardware/lot-square/05-FIRMWARE.md`.

    idf.py set-target esp32s3
    idf.py build flash monitor

Implemented logic: the RTC-RAM inbox queue (`main/inbox.c`) and the wake/sleep dispatcher (`main/app_main.c`).
