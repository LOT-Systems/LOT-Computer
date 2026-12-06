# LOT-01 HW-LEDGER: compressed state (read first each session)

Every session adds one block. Each block is under 15 lines and holds only the facts the next session needs.

---

## HW-01 · 2026-12-06 · branch claude/brave-lamport-xziibd
```
STATE   P0 Architecture DONE (docs 01-09, BOM csv, 3 PDFs, sim selftest PASS)
DEVICE  40x40x5mm (fallback 5.8) · 316L 2-part (P1 back/frame #8 mirror, P2 bezel+0.55 glass)
CORE    ESP32-S3R8 chip-down · Sharp LS013B7DH03 memory LCD · HM0360-class cam · BME688 · BHI260AP · OPT3004
POWER   ~80mAh L-cell · BQ51050B Qi RX via GLASS face (steel blocks Qi) · dock 5W TX · ~6d @10min poll
API     /api/device/* Bearer device token (sha256 in `devices`), events device_copy/device_capture/device_paired
        + weather_update(source lot-01). Notifs <=64ch, 3x16 lines, <=6/day, DND 22-07. Spec=doc07, mock=hardware/lot-device-sim
KEY     F1 Qi≠steel · F2 antenna under glass chin · F3 5mm tight · F4 BME688 vent · F5 FCC/CE $10-25k · F6 UN38.3
COST    unit $113-199 @100 · NRE $14-40k · program $26-60k (ESTIMATES, verify)
BLOCKED web fetch of lot-systems.com/brand/institute (sandbox network policy) -> brand taken from repo style guide
NEXT    HW-02: implement server device-api.ts + migration + Log tab rendering + feature flag; device page stub;
        order P1 dev kits (BOM section A); request PCBWay CNC + FCC lab quotes; start Fusion STEP of P1/P2
```
