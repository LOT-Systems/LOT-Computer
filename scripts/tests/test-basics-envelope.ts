/**
 * BASICS envelope check — LOT-FM-001 §1.2.
 * Fails (exit 1) if any month breaches the USD 40 landed ceiling or the 60%
 * margin floor, or if the manifest drifts from 23 items.
 *
 * Run: yarn test:basics  (npx tsx --tsconfig tsconfig.json ...)
 */

import { BASICS_MANIFEST } from '../../src/shared/constants/basics'
import {
  basicsEnvelopeYear,
  BASICS_EST_COGS_USD,
} from '../../src/server/utils/basics-envelope'

let failed = false
const fail = (msg: string) => {
  failed = true
  console.error('FAIL  ' + msg)
}

if (BASICS_MANIFEST.length !== 23) fail(`manifest has ${BASICS_MANIFEST.length} items, expected 23`)
const codes = new Set(BASICS_MANIFEST.map((i) => i.code))
if (codes.size !== 23) fail('duplicate item codes')
for (const c of codes) if (!(c in BASICS_EST_COGS_USD)) fail(`no COGS estimate for ${c}`)
for (const item of BASICS_MANIFEST)
  if (!item.months.length || item.months.some((m) => m < 1 || m > 12))
    fail(`bad cadence on ${item.code}`)

const year = basicsEnvelopeYear()
console.log('MO  GOODS   LANDED  MARGIN  ITEMS')
for (const m of year.months) {
  console.log(
    `${String(m.month).padStart(2, '0')}  $${m.goodsUsd.toFixed(2).padStart(5)}  $${m.landedUsd
      .toFixed(2)
      .padStart(5)}  ${(m.margin * 100).toFixed(0)}%     ${m.codes.join(' ')}`
  )
  if (!m.withinCeiling) fail(`month ${m.month} breaches envelope`)
}
console.log(
  `AVG GOODS $${year.avgGoodsUsd.toFixed(2)} | AVG LANDED $${year.avgLandedUsd.toFixed(
    2
  )} | AVG MARGIN ${(year.avgMargin * 100).toFixed(0)}% | WORST MO ${year.worstMonth.month} $${year.worstMonth.landedUsd.toFixed(2)}`
)

if (failed) process.exit(1)
console.log('PASS  ENVELOPE HOLDS. NEVER BREACH THE CEILING.')
