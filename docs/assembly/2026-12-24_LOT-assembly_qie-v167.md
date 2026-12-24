# LOT Assembly — QIE v167
## 2026-12-24 · Log Gap
### S-2: VADIK MARMELADOV

## Built
| ID | What |
|---|---|
| P239 log-gap | 3+ distinct widget sources in 24h, 0 log entries. Confidence 0.58–0.80. Inverse of P238. |
| Arch104 Log Gap Sentinel | energy low/moderate; dominant planner/selfcare/energy/mood/intentions. Physiological cohort: low-energy users now have a log-silence path. |
| J101 daily-log-gap-check | 21:00 UTC. Today: 0 notes, 3+ widget event types → `log_gap`. |
| LOGGAP: | Minimal Log handler: LOG ENTRIES 0 / WIDGET SOURCES / WIDGETS > LOG · TODAY. |
| logGapNode | New WIDGET_DEPENDENCY_MAP node (log + 7 widget sources). |
| `recordLogGap` | Client signal recorder. |
| About.tsx counters | Synced v165 → v167: 239 patterns · 104 archetypes · 101 jobs. |

System widget: v167 entry + USERSHIP_TRANSMISSION dated 2026-12-24.

## Dependency findings
- Widget: bridge (P238) and gap (P239) are now a complementary pair over the same 24h signal window; `day238`/`logSig238` are shared.
- Log: `log_gap` is registered in the api.ts display list (events missing from it are not served to the Log).

## Verification
- Client build (`esr scripts/build/client.build.ts -prod`): PASS.
- Server `tsc -p tsconfig.server.json`: 39 errors before = 39 after (pre-existing baseline, see v166 note).

## Honest notes
- P239 thresholds and the 21:00 UTC window are provisional, untested on live data. Server clock is UTC, so "today" is the UTC day, not the user's local day.
- J101 and J100 run per-user queries in a loop (limit 2000 users); acceptable now, revisit if user count grows.
- Not done this run: company/site MD development (read only); server tsc baseline fix (recommend a dedicated session); lexicon/doctrine unchanged (no token earned).
- Dependency install needed `npm ci --legacy-peer-deps` (plain `npm ci` fails ERESOLVE on nanostores).
