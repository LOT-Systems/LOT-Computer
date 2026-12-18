/**
 * LOT-FM-001 · BASIC ration — COGS ceiling gate.
 * Fails (exit 1) if any single box breaches USD 40 landed or margin < 60%.
 * Run: npx tsx --tsconfig tsconfig.paths.json scripts/basics/ceiling-check.ts
 */
import { envelope, LANDED_CEILING_USD, MARGIN_FLOOR } from '../../src/server/basics/cogs'
import { RATION_LOAD } from '../../src/shared/basics/manifest'

const r = envelope(12)
const pad = (s: string | number, n: number) => String(s).padStart(n)
console.log('LOT-FM-001 · BASIC · ENVELOPE CHECK')
console.log(`LOAD ITEMS: ${RATION_LOAD.length}  CEILING: $${LANDED_CEILING_USD}  FLOOR: ${MARGIN_FLOOR * 100}%`)
console.log('MO  ITEMS  LANDED  MARGIN')
for (const x of r.months) {
  console.log(`${pad(x.m + 1, 2)}  ${pad(x.items, 5)}  ${pad(x.landed.toFixed(2), 6)}  ${pad((x.margin * 100).toFixed(0), 5)}%`)
}
console.log(`AVG LANDED $${r.avgLanded.toFixed(2)} · PEAK $${r.peakLanded.toFixed(2)} · MIN MARGIN ${(r.minMargin * 100).toFixed(0)}%`)
if (RATION_LOAD.length !== 23) { console.error('FAIL: load must be 23 items'); process.exit(1) }
if (r.missing.length) { console.error('FAIL: missing COGS for', r.missing.join(', ')); process.exit(1) }
console.log(r.ok ? 'STATUS: WITHIN ENVELOPE' : 'STATUS: BREACH')
process.exit(r.ok ? 0 : 1)
