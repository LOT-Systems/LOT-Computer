/**
 * LOT-FM-001 — BASIC envelope check. Run: npx tsx scripts/tests/basics-check.ts
 * Fails (exit 1) if any issue in the 12-month cycle breaches the COGS ceiling
 * or margin floor, if the manifest is not exactly 23 lines, or if the
 * UPGRADE state machine drifts from doctrine.
 */
import {
  BASIC_ITEM_COUNT,
  BASIC_MANIFEST,
  BASIC_MARGIN_FLOOR_PCT,
  addMonths,
  issueLoad,
  nextBasicState,
  validateRoster,
} from '../../src/shared/basics'
import { BASIC_COGS, annualCostReport } from '../../src/server/utils/basics-cogs'

let fail = 0
const check = (ok: boolean, msg: string) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`)
  if (!ok) fail++
}

check(BASIC_MANIFEST.length === BASIC_ITEM_COUNT, `MANIFEST = ${BASIC_MANIFEST.length} LINES`)
check(new Set(BASIC_MANIFEST.map((i) => i.nsn)).size === BASIC_ITEM_COUNT, 'NSN UNIQUE')
check(BASIC_MANIFEST.every((i) => BASIC_COGS[i.nsn]), 'EVERY LINE HAS COGS')
check(BASIC_MANIFEST.every((i) => i.offset < i.cadence), 'OFFSET < CADENCE')
// every item issued at least once per 12-month cycle
const seen = new Set<string>()
for (let n = 1; n <= 12; n++) issueLoad(n).forEach((i) => seen.add(i.nsn))
check(seen.size === BASIC_ITEM_COUNT, `ALL ${BASIC_ITEM_COUNT} ISSUED WITHIN 12 MO`)
check(issueLoad(0).length === 0 && issueLoad(13).length === issueLoad(1).length, 'LOAD CYCLES AT 12')

const { issues, peak, quoted } = annualCostReport()
console.log('\nISSUE  LINES  GOODS    LANDED   MARGIN')
for (const c of issues) {
  console.log(
    `${String(c.no).padStart(5)}  ${String(issueLoad(c.no).length).padStart(5)}  ` +
      `${c.goodsUsd.toFixed(2).padStart(6)}   ${c.landedUsd.toFixed(2).padStart(6)}   ${c.marginPct.toFixed(1)}%`
  )
}
console.log('')
check(issues.every((c) => c.withinCeiling), `PEAK LANDED ${peak.landedUsd} ≤ 40 (ISSUE ${peak.no})`)
check(issues.every((c) => c.marginPct >= BASIC_MARGIN_FLOOR_PCT), `MARGIN ≥ ${BASIC_MARGIN_FLOOR_PCT}% EVERY ISSUE`)
console.log(`INFO  SUPPLIER QUOTES CONFIRMED: ${quoted}/${BASIC_ITEM_COUNT}`)

check(nextBasicState('USERSHIP', 'UPGRADE') === 'PENDING', 'USERSHIP → PENDING')
check(nextBasicState('PENDING', 'ROSTER_CONFIRMED') === 'ON_STRENGTH', 'PENDING → ON STRENGTH')
check(nextBasicState('ON_STRENGTH', 'FIRST_ISSUE_DELIVERED') === 'STEADY_STATE', 'ON STRENGTH → STEADY STATE')
check(nextBasicState('STEADY_STATE', 'STAND_DOWN') === 'USERSHIP', 'STAND DOWN → USERSHIP')
check(nextBasicState('USERSHIP', 'STAND_DOWN') === null, 'NO STAND DOWN FROM USERSHIP')
check(nextBasicState('USERSHIP', 'ROSTER_CONFIRMED') === null, 'NO SKIP TO ON STRENGTH')
check(addMonths('2026-11', 2) === '2027-01', 'MONTH ROLLOVER')
check(validateRoster({}).length > 0, 'EMPTY ROSTER REJECTED')
check(
  validateRoster({ name: 'A', line1: '1 X ST', city: 'NY', region: 'NY', postal: '10001', country: 'US', top: 'M', bottom: 'M', sock: 'M', cadenceStart: '2027-01' }).length === 0,
  'VALID ROSTER ACCEPTED'
)

console.log(fail ? `\nRED — ${fail} FAILURE(S)` : '\nGREEN — ENVELOPE HOLDS')
process.exit(fail ? 1 : 0)
