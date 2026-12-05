# LOT Pager P1 — Compressed State (read this first each session)

`S=HW-02 · 2026-12-05 · phase=P0 Spec · rev=A`

**Device:** 40×40×5 mm, 316L 2-part (A: #8 mirror back, B: bezel + 0.55 glass). Front: Sharp LS013B7DH03 128² Memory LCD, HM0360 camera, steel COPY button (snap dome). ESP32-S3-PICO-1-N8R2 · BME688 (BSEC2) · BMA400 · 0820 ERM · BQ51050B Qi RX + 202030 70 mAh LiPo · TPS62840 · MAX17048 · 2450AT18A100 antenna.
**Charging:** Qi through the FRONT glass, face-down (steel back can't pass Qi). Fallbacks: sapphire back window, then pogo.
**API:** `/api/device/v1` {pair, sync(ETag/304), ack→etag, copy→Log{event:'note',metadata.source:'lot-pager'}, telemetry(summary ≤512 B), capture(opt-in), DELETE self}. Bearer `lotd_` token, stored as sha256. Mount outside the cookie guard in `src/server/server.ts`.
**Numbers:** COGS ≈ $143/unit · NRE ≈ $21–29k · pilot all-in ≈ $36–44k · battery ≈ 10 d @ 15 min poll · stack 5.6 mm at Rev A → 4.85 with DVT fixes · MP Jun 2027 ±6 wk.
**Open decisions (Inventor):** D1 face-down charge OK? · D2 5.5 mm acceptable? · D3 module vs chip-down radio · D4 camera role · D5 product name.
**Top risks:** R1 Qi through front · R2 thickness · R3 RF through steel · R5 certification cost.
**Done:** HW-01…10 + PDFs, sim (SELF-TEST PASS), firmware skeleton (uncompiled).
**Next session (HW-02):** implement server `Device`/`DeviceNotification` models + migration + `src/server/routes/device-api.ts`; run the sim against localhost; Settings → Devices pair UI; AI composer job. Then: KiCad schematic v0.1.
**Blocked:** lot-systems.com / brand. / institute. and distributor sites are not reachable from the cloud session (network allowlist). Brand alignment and live prices are still unverified.

## Session log (one line per session)
- HW-01 2026-12-05 — Program created: plan, BOM, roadmap, mech, FW, API, sim, charger, mfg, manual, PDFs.
