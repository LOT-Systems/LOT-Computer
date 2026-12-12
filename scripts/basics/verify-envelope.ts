/**
 * LOT-FM-001 — envelope gate. Exits non-zero on any ceiling breach.
 * Run: npx esr ./scripts/basics/verify-envelope.ts
 */
import { verifyBasicsEnvelope, fixedPerIssue, BASICS_PROCESSING_USD } from '../../src/server/utils/basics-cogs'
import { BASICS_LANDED_CEILING_USD, BASICS_MANIFEST } from '../../src/shared/constants/basics'

const r = verifyBasicsEnvelope(12)
const pad = (s: string | number, n: number) => String(s).padStart(n)
console.log('LOT-FM-001 / BASIC / ENVELOPE GATE')
console.log(`ITEMS ${BASICS_MANIFEST.length}  CEILING ${BASICS_LANDED_CEILING_USD.toFixed(2)}  FIXED/ISSUE ${fixedPerIssue().toFixed(2)}  PROCESSING ${BASICS_PROCESSING_USD.toFixed(2)}`)
if (r.missingCogs.length) console.log('MISSING COGS:', r.missingCogs.join(' '))
console.log('MO  ITEMS   GOODS   FIXED  LANDED  GROSS   NET')
for (const m of r.months) {
  console.log(
    `${pad(String(m.month + 1).padStart(2, '0'), 2)}  ${pad(m.items, 5)}  ${pad(m.goods.toFixed(2), 6)}  ${pad(m.fixed.toFixed(2), 6)}  ${pad(m.landed.toFixed(2), 6)}  ${pad((m.grossMargin * 100).toFixed(0) + '%', 5)}  ${pad((m.netMargin * 100).toFixed(0) + '%', 4)}${m.breach ? '  BREACH' : ''}`
  )
}
console.log(`MAX LANDED ${r.maxLanded.toFixed(2)}  AVG LANDED ${r.avgLanded.toFixed(2)}  MIN GROSS ${(r.minGrossMargin * 100).toFixed(0)}%  AVG GROSS ${(r.avgGrossMargin * 100).toFixed(0)}%`)
console.log(r.pass ? 'STATUS: GREEN — CEILING HELD' : `STATUS: RED — ${r.breaches} BREACH(ES)`)
process.exit(r.pass ? 0 : 1)
