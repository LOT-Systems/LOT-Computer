/**
 * LOT-FM-001 BASIC — module verification.
 * Run: npx tsx --tsconfig tsconfig.server.json ./scripts/tests/test-basics.ts
 * Checks the 23-line load, the load engine, the upgrade state machine,
 * and the COGS envelope (USD 40 ceiling, 60% margin floor) over a full cycle.
 */
import assert from 'node:assert/strict'
import {
  RATION_LOAD,
  loadForIssue,
  rationTransition,
  allowedEvents,
  BASICS_PRICE_USD,
} from '../../src/shared/basics'
import { envelopeCheck, LINE_COGS_USD } from '../../src/server/utils/basics-cogs'

let n = 0
const ok = (name: string, fn: () => void) => {
  fn()
  n++
  console.log(`PASS ${String(n).padStart(2, '0')} ${name}`)
}

ok('LOAD IS 23 LINES, UNIQUE SEQ 01-23', () => {
  assert.equal(RATION_LOAD.length, 23)
  assert.deepEqual(
    RATION_LOAD.map((i) => i.seq),
    Array.from({ length: 23 }, (_, i) => String(i + 1).padStart(2, '0'))
  )
})

ok('ISSUE 01 CARRIES EVERY LINE', () => assert.equal(loadForIssue(1).length, 23))
ok('ISSUE 02 CARRIES MONTHLY ONLY', () =>
  assert.ok(loadForIssue(2).every((i) => i.cadence === 'MONTHLY')))
ok('ISSUE 04 ADDS QUARTERLY, NOT SEMI-ANNUAL', () => {
  const l = loadForIssue(4)
  assert.ok(l.some((i) => i.cadence === 'QUARTERLY'))
  assert.ok(!l.some((i) => i.cadence === 'SEMI-ANNUAL'))
})
ok('ISSUE 07 ADDS SEMI-ANNUAL', () =>
  assert.ok(loadForIssue(7).some((i) => i.cadence === 'SEMI-ANNUAL')))
ok('INVALID ISSUE NUMBERS SHIP NOTHING', () => {
  assert.equal(loadForIssue(0).length, 0)
  assert.equal(loadForIssue(-1).length, 0)
  assert.equal(loadForIssue(1.5).length, 0)
})

ok('STATE MACHINE: FULL PATH AND STAND DOWN', () => {
  assert.equal(rationTransition('USERSHIP', 'UPGRADE'), 'PENDING')
  assert.equal(rationTransition('PENDING', 'ROSTER_CONFIRMED'), 'ON_STRENGTH')
  assert.equal(rationTransition('ON_STRENGTH', 'FIRST_ISSUE_DELIVERED'), 'STEADY_STATE')
  for (const s of ['PENDING', 'ON_STRENGTH', 'STEADY_STATE'] as const)
    assert.equal(rationTransition(s, 'STAND_DOWN'), 'USERSHIP')
})
ok('STATE MACHINE: REFUSALS', () => {
  assert.equal(rationTransition('CIVILIAN', 'UPGRADE'), null)
  assert.equal(rationTransition('USERSHIP', 'STAND_DOWN'), null)
  assert.equal(rationTransition('USERSHIP', 'ROSTER_CONFIRMED'), null)
  assert.equal(rationTransition('STEADY_STATE', 'UPGRADE'), null)
  assert.deepEqual(allowedEvents('CIVILIAN'), [])
})

ok('EVERY LINE PRICED', () =>
  assert.ok(RATION_LOAD.every((i) => typeof LINE_COGS_USD[i.seq]?.usd === 'number')))

const env = envelopeCheck()
ok('ENVELOPE: WORST ISSUE <= USD 40 LANDED, MARGIN >= 60%', () => {
  assert.ok(env.worst.withinCeiling, `landed ${env.worst.landedUsd}`)
  assert.ok(env.worst.withinMargin, `margin ${env.worst.marginPct}`)
  assert.ok(env.pass)
})

console.log('')
console.log('ISSUE  LINES  GOODS  OVERHEAD  LANDED  MARGIN')
for (const i of env.issues)
  console.log(
    `${String(i.issueNo).padStart(5, '0')}  ${String(i.lines).padStart(5)}  ${i.goodsUsd.toFixed(2).padStart(5)}  ${i.overheadUsd.toFixed(2).padStart(8)}  ${i.landedUsd.toFixed(2).padStart(6)}  ${i.marginPct.toFixed(2).padStart(5)}%`
  )
const avg = env.issues.reduce((s, i) => s + i.landedUsd, 0) / env.issues.length
console.log(`\nWORST ISSUE ${env.worst.issueNo}: LANDED USD ${env.worst.landedUsd} / CEILING 40 / MARGIN ${env.worst.marginPct}%`)
console.log(`CYCLE AVG LANDED USD ${avg.toFixed(2)} / AVG MARGIN ${(((BASICS_PRICE_USD - avg) / BASICS_PRICE_USD) * 100).toFixed(2)}%`)
console.log(`QUOTES CONFIRMED ${env.confirmedLines}/${env.totalLines}`)
console.log(`\n${n} CHECKS PASS`)
