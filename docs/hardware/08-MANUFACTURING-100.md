# 08 · Manufacturing: the 100-unit run

## 1. Build flow

```
PCBWay PCBA (110) ─► flash + functional test (jig) ─► FPC loop + LCD + camera fit
   ─► battery attach (PCM/NTC check) ─► glass bond into H2 ─► screw H1+H2 ─► polish check
   ─► charge on dock 100 % ─► pair to owner account (lotctl pair + provision) ─► burn-in 24 h
   ─► final QA photo ─► box
```

## 2. Test jig (pogo bed on the 10 test pads)

| Step | Pass criterion |
|------|----------------|
| 3V3 rail | 3.30 V ± 2 %. **Measure on the first board before fitting anything else:** 1.8 V means the wrong R12 |
| Flash firmware over USB pads | CRC OK. The build **must** contain the release key in `ota_key.h`, or the unit can never update itself (05 §8). Check: console `update` prints `OK update`, not `ERR` |
| BME688 read | T within 2 °C of reference; RH within 5 % |
| Motion sensor (Session 18) | Console `motion` prints `OK`, and `FACE-DOWN` with the unit on its face. A wrong sign means the chip or the sign in `motion.h` is turned |
| Camera frame | Non-blank 320×320 |
| LCD pattern | Operator eye check, checkerboard |
| LCD VCOM (Session 05) | 1.00 Hz ± 1 % on the EXTCOMIN net after first boot (RTC CLKOUT rewritten from the 32 kHz factory value); console `status` shows `rtc=0`. High level within 0.1 V of 3V3 (S12) |
| Sleep current (Session 12) | Measure at VBAT with the camera in standby. Limit to be set from the dev kit (target ≈ 15 µA plus the camera) |
| Haptic | **First board, before the motor is soldered:** `buzz` gives 1.70 V RMS across 25 Ω, never above 1.85 V (S13). Every unit: microphone threshold |
| Wi-Fi | RSSI > −60 dBm at 1 m in the jig, `/pull` 200 on staging |
| Copy | Jig presses the button → `device_copy` appears on the staging test account |
| Start with the key held (Session 15) | Power up with the Copy key pressed: the unit starts normally. Then hold TP5 to GND at power-up: the ROM loader answers |
| Charge current limit (Session 11) | **Measure on the first board before connecting a cell:** 5 V on the charger input, a battery simulator at 3.7 V: 38 to 42 mA. About 200 mA means the wrong R8 |
| Battery temperature | Replace the NTC with 10 kΩ: charges. 2.4 kΩ (hot) and 36 kΩ (cold): stops |
| NFC charge | Charge current > 35 mA on the reference dock; console `status` shows `chg=CHARGING/0` (Session 06) |
| Ship mode (last step, Session 06) | Lift off the dock, console `ship` → `OK ship`; current < 1 µA after USB is removed; re-dock wakes the unit and shows the last note |

The jig script reuses `lotctl.py sim` for the server checks. The jig itself is a P4 deliverable.

## 3. Quality targets

- Cosmetic: no visible scratch on the polished side at 30 cm under a D65 light box. Protective film stays on until the box.
- Yield target: ≥ 92 % first pass. Ten spare sets cover the remainder.
- Serial numbering: `LOT-01-0001` … `LOT-01-0110`, laser-marked inside H1 and printed on the pairing card.

## 4. Compliance

- FCC Part 15B + 15C (Wi-Fi/BLE/NFC). PICO-1 has no modular grant, so a full test is required (risk R2).
- CE RED (EN 300 328, EN 301 489, EN 62368-1).
- UN 38.3 battery transport test (cell vendor supplies).
- RoHS / REACH declarations (PCBWay + vendors).
- Lithium shipping: UN3481 (batteries packed in equipment), ≤ 100 Wh, Section II.

## 5. Logistics

PCBWay ships boards and housings DDP. Final assembly is done by LOT, or by PCBWay box-build on quote.
Units ship with a dock, a USB-C cable, a printed quick-start card and the PDF user manual.
