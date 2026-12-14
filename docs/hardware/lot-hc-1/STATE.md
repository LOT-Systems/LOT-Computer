# HC-1 STATE CAPSULE (compressed — read first every session)

```
LAST   S1 2026-12-14  plan+BOM+9docs+PDFs+sim(7/7)+fw skeleton(syntax ok)
NEXT   S2 server connector: devices + device_notifications tables (migration),
       /api/device/{pair-code,pair,notifications,copy,telemetry,firmware},
       bearer auth, add 'device_copy' to LogEvent + /api/logs displayableEvents,
       composer in scheduled-jobs.ts; feature flag DEVICE_API=off by default;
       run device-sim against local server.
CORE   ESP32-S3FH4R2 · LS011B7DH03 160x68 MemLCD · BME688 · BMI270 · HM01B0
       BQ51050B Qi RX · TPS63802 · ~120 mAh 1.8 mm LiPo · 316L 2-part shell
Z      4.65 mm budget / 5.00 (margin 0.35) — camera in PCB cut-out
POWER  ~7.4 mAh/day → ~14.6 d (15-min poll)
COST   ~$95/unit @100; program ~$12.8k excl. cert ($6–12k)
GATES  G1 5mm closes (P4) · G2 Wi-Fi≥8m + Qi≥0.3C through glass (P5) · G3 EMC prescan
RISKS  R1 Z-height · R2 Qi under LCD/steel · R3 bare-chip cert · R4 RF in steel
OPEN   D1 6mm fallback? D2 camera upload? D3 MemLCD vs OLED? D4 316L? D5 name? D6 screws vs glue
FACTS  Qi + Wi-Fi cannot pass steel → glass front, charge face-down.
       Repo has NO notification system yet; Log model = (event,text,metadata,context).
       lot-systems.com / brand / institute not reachable from cloud sandbox (allowlist needed).
```
