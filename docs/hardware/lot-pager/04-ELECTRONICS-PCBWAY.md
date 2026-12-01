# 04 · Electronics & PCBWay Manufacturing

## 1. Block diagram

```
            Qi field (through glass)
                   │
              [L1 Rx coil]
                   │
           ┌──[U6 BQ51050B Qi Rx + Li-ion charger]──┐
           │                                         │
      [BT1 LiPo 85 mAh]──[U10 BQ2970 protect]──[U7 MAX17048 gauge]──I²C
           │
      [U8 TPS62840 3.3 V buck, 60 nA Iq] ──┬───────────── VDD 3V3 (always on)
                                           ├─[U11 load sw]─ VDD_DISP (Sharp LCD 3V/5V EXTCOMIN)
                                           └─[U11 load sw]─[U9 LDOs 2.8/1.5 V]─ CAMERA
  ┌──────────────── U1 ESP32-S3FH4R2 ──────────────────┐
  │ Wi-Fi/BLE ── pi-match ── ANT1 2450AT18A100        │
  │ DVP 8-bit + XCLK + SCCB ─────── U2 OVM7692 camera  │
  │ SPI (SCLK, MOSI, CS) ────────── U3 Sharp LS013B7DH05│
  │ I²C ── U4 BME688 · U5 BMI270 · U7 MAX17048        │
  │ GPIO0 (RTC) ── SW1 Copy dome    GPIO (RTC) ── BMI270 INT1 (tap wake)
  │ GPIO ── D1 tally LED (hard-wired to camera power rail too)
  │ USB-D+/D− ── test pads (factory flashing, no connector)
  └───────────────────────────────────────────────────┘
```

Privacy by hardware: **D1 is powered from the camera rail.** If the camera has power, the LED is lit,
whatever the firmware does.

## 2. Key design rules

- Every wake source (Copy button, BMI270 INT1) goes to **RTC-capable GPIOs**, so it can wake the chip from deep sleep.
- Antenna in the top-left corner, with a 4 × 6 mm copper keep-out on all layers. Pi-match (3× 0402 DNP) tuned with a VNA
  **inside the closed shell**.
- BME688 sits on the far edge from the SoC and charger (self-heating), and has a slot-cut thermal island.
- Qi coil connects to the main PCB over the rigid-flex tail, which also carries the display.
- Factory interface: 6 pogo pads (3V3, GND, USB D+, D−, EN, GPIO0) for the bed-of-nails jig.

## 3. PCB specification (PCBWay order sheet)

| Field | Value |
|---|---|
| Type | Rigid-flex, 4 rigid layers + 1 flex layer (display/coil tail) |
| Rigid thickness | 0.50–0.60 mm FR4 TG170 |
| Outline | U-shape 38.4 × 38.4 mm with 26 × 30 mm centre cut-out (cell pocket) |
| Min track/space | 0.1 / 0.1 mm (4/4 mil) |
| Vias | 0.2 mm drill / 0.4 mm pad; via-in-pad filled+capped under the QFN thermal pad |
| Copper | 1 oz outer, 0.5 oz inner |
| Finish | ENIG (flat pads for WLP/LGA) |
| Impedance | 50 Ω coplanar waveguide (RF trace), controlled |
| Solder mask | Matte black |
| Quantity | EVT1: 10 · DVT: 20 · PVT: 110 |
| Assembly | Turnkey PCBA, double-sided, **X-ray inspection** for QFN56/LGA/WLP, stencil 0.1 mm |
| Deliverables to PCBWay | Gerber RS-274X, IPC-356 netlist, BOM (CSV), centroid/CPL, assembly PDF, stackup note |

ECAD: **KiCad 8** (open, versioned in this repo under `hardware/sq01-pcb/` from P3).

## 4. Bring-up checklist (EVT1)

1. Current-limited 3.8 V on the battery pads. Idle current ≤ 15 µA in deep sleep.
2. Flash over the pogo jig (USB-JTAG). The boot log shows the MAC address.
3. I²C scan: 0x76/0x77 (BME688), 0x68/0x69 (BMI270), 0x36 (MAX17048).
4. Display test pattern. Camera JPEG capture → serial dump.
5. Wi-Fi RSSI against a reference router at 1/5/10 m, shell open and shell closed.
6. Qi charge on the Dock and a generic pad. Log the temperature of the steel at 4 points.
