/**
 * LOT-FM-001 envelope check — run: npx tsx scripts/ration/ration-check.ts
 * Exits non-zero if any month breaches the USD 40 landed ceiling or 60% floor,
 * if the item count is not 23, or if the public ledger leaks COGS.
 */
import {
  RATION_ITEMS,
  checkEnvelope,
  getCadenceDivergence,
  getPublicLedger,
} from '../../src/shared/constants/ration.ts'

const env = checkEnvelope()
console.log('MO  ITEMS  GOODS    LANDED   MARGIN  CEIL')
for (const m of env.months) {
  console.log(
    `${String(m.month).padStart(2, '0')}  ${String(m.itemCount).padStart(5)}  $${m.goodsUsd.toFixed(2).padStart(6)}  $${m.landedUsd.toFixed(2).padStart(6)}  ${m.marginPct.toFixed(1)}%   ${m.withinCeiling ? 'OK' : 'BREACH'}`
  )
}
console.log(`AVG GOODS $${env.avgGoodsUsd.toFixed(2)} · WORST MO ${env.worstMonth} $${env.worstLandedUsd.toFixed(2)} LANDED`)

const div = getCadenceDivergence()
console.log(`CADENCE DIVERGENCE (§2.1 vs §2.3): ${div.length}`)
for (const d of div) console.log(`  MO ${String(d.month).padStart(2, '0')} ${d.code} ${d.kind}`)

const fail: string[] = []
if (RATION_ITEMS.length !== 23) fail.push(`ITEM COUNT ${RATION_ITEMS.length} != 23`)
if (!env.allWithinCeiling) fail.push('CEILING BREACH')
if (!env.allAboveMarginFloor) fail.push('MARGIN FLOOR BREACH')
if (JSON.stringify(getPublicLedger()).includes('estCogs')) fail.push('PUBLIC LEDGER LEAKS COGS')
if (fail.length) {
  console.error('RED:', fail.join(' · '))
  process.exit(1)
}
console.log('GREEN: 23 ITEMS · ALL MONTHS <= $40 LANDED · >=60% MARGIN · COGS WITHHELD')
