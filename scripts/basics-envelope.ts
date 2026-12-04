/**
 * LOT-FM-001 · BASIC (RATION) · ENVELOPE CHECK
 * Usage: npx tsx scripts/basics-envelope.ts   (exit 1 on breach)
 */
import { BASICS_MANIFEST } from '../src/shared/constants/basics'
import { envelope, BASICS_UNIT_COST } from '../src/server/basics/cogs'

if (BASICS_MANIFEST.length !== 23) {
  console.error(`MANIFEST BREACH: ${BASICS_MANIFEST.length} LINE ITEMS, 23 REQUIRED`)
  process.exit(1)
}
const sns = new Set(BASICS_MANIFEST.map((i) => i.sn))
if (sns.size !== 23) { console.error('MANIFEST BREACH: DUPLICATE SN'); process.exit(1) }
for (const sn of sns) if (!BASICS_UNIT_COST[sn]) { console.error(`COGS MISSING: ${sn}`); process.exit(1) }

const e = envelope()
console.log('MONTH  LANDED')
e.months.forEach((m, i) => console.log(`${String(i + 1).padStart(5)}  ${m.toFixed(2)}`))
console.log(`PEAK ${e.peak.toFixed(2)} · MEAN ${e.mean.toFixed(2)} · CEILING ${e.ceiling.toFixed(2)}`)
console.log(`MARGIN PEAK ${(e.marginAtPeak * 100).toFixed(0)}% · MEAN ${(e.marginAtMean * 100).toFixed(0)}%`)
console.log(`NET AFTER PAYMENT AT PEAK USD ${e.netAtPeak.toFixed(2)}`)
console.log(`QUOTES CONFIRMED ${e.quoted}/${e.total}`)
console.log(e.withinEnvelope ? 'STATUS: WITHIN ENVELOPE' : 'STATUS: BREACH')
process.exit(e.withinEnvelope ? 0 : 1)
