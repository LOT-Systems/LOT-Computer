# LOT Pager · Electrical Design

**Document:** HW-04 · Rev A · 2026-12-04

## 1. Block diagram

```
 Qi pad ~~► L1 coil ─► U4 BQ51050B (Qi Rx + Li-ion CC/CV 4.2V) ─► BAT LiPo 100–150mAh
                                                               │
                                     U5 MAX17048 (I²C) ◄───────┤
                                                               ▼
                                              U6 TPS62840 buck → 3V3 rail
                                                               │
 ┌──────────────────────── U1 ESP32-S3-PICO-1-N8R2 ────────────┴──────────────┐
 │ Wi-Fi/BLE ─► ANT 2450AT18B100 (at seam)                                    │
 │ SPI  ─► LCD Sharp LS013B7DH03 (SCS, SI, SCLK, EXTCOMIN via LEDC 1Hz)        │
 │ DVP 8-bit + XCLK + SCCB ─► CAM OVM7692 (power via U8 TPS22916 load switch) │
 │ I²C bus A ─► BME688 · LSM6DSV16X · MAX17048 · DRV2605L                     │
 │ GPIO0 ◄─ SW1 COPY (also BOOT strap, via 10k + RC debounce)                 │
 │ INT ◄─ LSM6DSV16X INT1 (MLC gesture) · BQ51050B CHG/PG                     │
 │ USB D+/D- ─► factory pogo pads (flash, test, charge)                       │
 └────────────────────────────────────────────────────────────────────────────┘
 DRV2605L ─► M1 LRA (pager buzz)
```

## 2. Pin map (draft)

| ESP32-S3 GPIO | Net | Note |
|---|---|---|
| 0 | BTN_COPY | Strap pin. Holding it at power-on enters USB download mode, which is useful in the factory |
| 1–2 | I2C_SDA / I2C_SCL | 400 kHz, 4.7k pull-ups |
| 3 | IMU_INT1 | Wakes from deep sleep (ext1) |
| 4 | CHG_PG | Qi power-good, wakes the device |
| 5–7 | LCD_SCS / LCD_SI / LCD_SCLK | SPI2 |
| 8 | LCD_EXTCOMIN | 1 Hz from LEDC/ULP |
| 9 | CAM_PWR_EN | Load switch |
| 10–17, 18 | CAM_D0..D7, CAM_PCLK | DVP |
| 21, 38, 39 | CAM_VSYNC, CAM_HREF, CAM_XCLK | |
| 19–20 | USB_D- / USB_D+ | Test pads |

## 3. Power rails

| Rail | Source | Max load | Consumers |
|---|---|---|---|
| VBAT 3.0–4.2 V | LiPo | 500 mA peak | U6, DRV2605L |
| 3V3 | TPS62840 (750 mA) | 350 mA Wi-Fi TX peak | MCU, sensors, LCD |
| CAM 2.8 V / 1.8 V | LDO behind TPS22916 | 60 mA | Camera (EVT: confirm the OVM7692 rails) |

## 4. Charging

- BQ51050B is WPC Qi 1.x compliant, with 4.20 V regulation. Set ILIM for **0.5C (75 mA EVT / 50 mA DVT)**.
- Charge time is about 2.5 h.
- **Thermal:** the NTC sits against the battery. The BQ51050B TS pin cuts charging above 45 °C, and this has to be checked carefully with steel next to the coil.

## 5. PCB

- 6 layers, 0.6 mm, HDI 1+N+1.
- 37 × 37 mm with a 4 × 4 mm cut-out for the camera.
- Keep-out: 5 mm copper-free around the chip antenna, which faces the seam.
- Ferrite sheet between the coil and the PCB.
- Tools: KiCad 9. The project goes in `hardware/pcb/` (next session).

## 6. AI-grade sensors

| Sensor | AI feature | Use in LOT |
|---|---|---|
| BME688 | Gas scanner with BME AI-Studio classifiers (e.g. "fresh air / coffee / cooking") and BSEC2 IAQ index | Weather and air context for the Memory Engine. Can trigger "open a window" nudges |
| LSM6DSV16X | Machine Learning Core decision trees run on the sensor at µA | Wake on lift, double-tap to dismiss, face-down = do not disturb |
