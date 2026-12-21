/**
 * LOT-FM-001 · BASIC — envelope check.
 * Fails (exit 1) if any issue month breaches the USD 40 landed ceiling or the
 * 60% margin floor. Run: npx esr scripts/basics-envelope.ts
 */
import { evaluateEnvelope, LANDED_CEILING_USD, MARGIN_FLOOR } from '../src/server/utils/basics-cogs'

const r = evaluateEnvelope()
const pad = (s: string | number, n: number) => String(s).padEnd(n)
console.log('LOT-FM-001 · BASIC · ENVELOPE CHECK')
console.log('MO  LINES  LANDED   MARGIN')
for (const x of r.months) {
  console.log(`${pad(String(x.m + 1).padStart(2, '0'), 4)}${pad(x.lines, 7)}${pad(x.landed.toFixed(2), 9)}${(x.margin * 100).toFixed(0)}%`)
}
console.log(`PEAK ${r.peakLanded.toFixed(2)} / CEILING ${LANDED_CEILING_USD.toFixed(2)} · AVG ${r.avgLanded.toFixed(2)} · MIN MARGIN ${(r.minMargin * 100).toFixed(0)}% / FLOOR ${MARGIN_FLOOR * 100}%`)
console.log(`QUOTED LINES ${r.quotedLines}/23 · CEILING ${r.verdict.ceiling} · MARGIN ${r.verdict.margin}`)
if (r.verdict.ceiling !== 'WITHIN' || r.verdict.margin !== 'WITHIN') process.exit(1)
