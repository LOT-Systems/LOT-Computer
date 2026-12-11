<!--
  LOT SYSTEMS CORPORATION · LOT® · COSMO® · brand.lot-systems.com
-->

# HW-LEDGER: LOT-P1 Compressed Session State

Each hardware session appends one compressed block. The next session reads **only the newest block**
to resume. Format: `KEY: value` lines, ≤ 25 lines per session.

---

## S01 · 2026-12-11 · HW-SR-20261211-01

```
PRODUCT:   LOT-P1 "LOT Pager" 40x40x5mm 316L, back=mirror#8, front=glass+LCD+cam+Copy
STACK:     ESP32-S3-MINI-1-N4R2 · LS013B7DH03 · BME688 · HM0360 · BMI270 · BQ51050B · TPS62840 · MAX17048 · LiPo~90mAh
PHYSICS:   all RF+Qi through front glass; charge face-down; ferrite on back plate
Z-BUDGET:  4.90mm closes only w/ 1.8mm cell + module in PCB cutout -> EVT @6.0mm recommended
COST:      ~$131/unit variable; program ~$31-34k for 100; ~5 months
SERVER:    DONE /api/device {pair,unpair,push} + /v1 {pager,copy,telemetry}; tokens lotd_<uid>_<secret>, sha256 in users.metadata.devices
LOGTAB:    DONE event device_copy -> "PAGER:" block
TESTS:     device API inject test 9/9 pass; tsc server 0 errors; yarn build green
FIRMWARE:  skeleton written (wake/poll/copy/telemetry/LCD/BME688); NOT compiled (platform download blocked in session network)
PDF:       9 manuals in docs/hardware/pdf
BLOCKED:   brand/about/institute sites unreachable from session network (not read)
NEXT:      SW-2 AI engines -> pagerQueue · SW-3 Settings->Devices UI · FW-2 BLE provisioning · HW-B KiCad schematic
DECIDE:    6.0mm EVT? module vs bare chip? Qi face-down vs NFC-WLC? USA final assembly? $400 bench budget?
```
