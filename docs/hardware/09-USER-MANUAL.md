# LOT-01 user manual

## What it is

A quiet companion to lot-systems.com. It shows one short note at a time and buzzes once when a new one arrives.
Press **Copy** to save the note to your Log.

## In the box

- LOT-01 (40 × 40 × 5 mm, stainless steel)
- LOT Dock (wireless charger) and a USB-C cable
- Pairing card

## First start

1. LOT-01 arrives asleep to protect its battery. Place it **face-down** on the dock: that wakes it. Leave it there for 30 minutes.
2. On lot-systems.com, open **Settings → Devices**, type a name if you like, and press **Pair a device**.
   The page shows a token once. Keep the page open.
3. Either:
   - **Camera:** type your Wi-Fi name and password on the page (they stay in your browser). If LOT-01 says
     "PRESS COPY TO START", press **Copy**. Hold its camera about 8 cm (3 in) from the code on the screen, for a few seconds.
     One buzz: the code is read. Then it says "Paired."; or
   - **Cable:** connect LOT-01 to a computer and run the line the page shows:
     `lotctl provision --port <port> --ssid <wifi> --password <pass> --token <token>`
4. Press **Done** on the page. To check the link, press **Send "Coffee time!"**.
5. The screen changes from "Pair me." to your first note.

## Everyday use

| You see or feel | Meaning |
|-----------------|---------|
| One buzz + a new note | A new note from LOT |
| Two buzzes | A priority note |
| Tap the screen twice | LOT-01 looks for a new note now. "CHECKING", then the note or "NO NEW NOTE" |
| Lay it on its face | Do not disturb: new notes arrive without a buzz. Priority notes still buzz. On the dock it buzzes as usual |
| Press **Copy** → one buzz | The note is saved. A moment later the screen says "COPIED > LOG": it is in your Log tab |
| "SAVED, SENDS LATER" | No Wi-Fi now. LOT-01 sends it by itself later, with the time you pressed. Up to 8 can wait |
| Three buzzes, "NOT SAVED: 8 WAITING" | 8 notes are already waiting for Wi-Fi. This one was not saved |
| "NOT PAIRED" | LOT-01 was removed from your account. Pair it again |
| "COPY FAILED" | The site could not take this note |
| "OFFLINE" | Wi-Fi or lot-systems.com not reachable |
| "Pair me. PRESS COPY TO START" | Not paired yet. Press Copy: the camera looks for the code for 2 minutes |
| "Add Wi-Fi on the page." | The code has no Wi-Fi in it. Type the name and password on the page, then show the code again |
| Three buzzes, "No Wi-Fi. Check the password." | The code was read, but the Wi-Fi did not work. Only 2.4 GHz networks work. Correct it on the page and show the code again |
| "Battery low. Place on charger." | Place it face-down on the dock |
| "Updating. KEEP ON DOCK" | New firmware is being installed. Leave it on the dock until the note comes back |

From 22:00 to 06:30 LOT-01 sends no notes of its own. Notes you send yourself from the site still arrive.

Notes can be in English, Russian, Ukrainian and most other European languages. Emoji are left out.

The note stays on screen while LOT-01 sleeps. The screen uses almost no power to do this.

## Charging

Place LOT-01 face-down in the dock. The dock light breathes while charging and stays solid when full (about 100 minutes).
A full charge lasts about 6 days at the default settings. Many double taps shorten it, to about 3 days at worst.

## Updates

LOT-01 updates itself from lot-systems.com while it is on the dock. If an update does not work, it goes back to the version it had.
**Settings → Devices** shows when one is waiting.

## Care

- The polished side is a mirror finish. Wipe it with a microfibre cloth. Avoid keys and coins.
- Do not cover the small hole on the side: it lets the weather sensor breathe.
- Keep it dry. LOT-01 has no water resistance rating.

## Privacy

The camera is **off** unless you use QR pairing or a photo feature, and it never streams.
Notes and weather readings go only to your lot-systems.com account.
To revoke the device, use **Settings → Devices**.

## Specifications

| Item | Value |
|------|-------|
| Size and weight | 40 × 40 × 5 mm, about 25 g |
| Body | 316L stainless steel, two parts; mirror back, satin face |
| Screen | 1.28″ 128 × 128 memory LCD, reflective silver |
| Camera | 320 × 320 monochrome, always-on capable, < 2 mW |
| Sensors | Temperature, humidity, pressure, air quality (BME688); motion (LIS2DUX12) |
| Radio | Wi-Fi 2.4 GHz, Bluetooth LE, NFC (charging) |
| Battery | Li-Po about 50 mAh, about 6 days |
| Charging | NFC wireless (LOT Dock, USB-C 5 V) |
