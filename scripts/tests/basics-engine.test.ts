import assert from 'node:assert/strict'
import {
  amendRoster, applyEvent, confirmPayment, correctTracking, shippedRows, voidPayment, normalizeRecord, setHolds, emptyRecord, transition, validateRoster, withinEnvelope,
  marginOf, monthlyTotalCents, addMonth, BASIC_PRICE_CENTS, type Roster,
} from '../../src/shared/basics/engine.ts'
import { manifestCard, nextIssueCard, CARD_COLS } from '../../src/shared/basics/card.ts'
import { RATION_MANIFEST, issueLoad, isIssued } from '../../src/shared/basics/manifest.ts'

const now = new Date('2026-10-03T00:00:00Z')
const good = validateRoster({
  shipping: { name: 'A B', line1: '1 Main', city: 'Austin', region: 'tx', postal: '78701' },
  sizing: { tee: 'xl', brief: 'M', sock: 'L' }, holds: ['005', '005', 'xx'], cadenceStart: '2026-11-01',
}, now)
assert(good.ok); const roster = (good as any).roster as Roster
assert.deepEqual(roster.holds, ['005']); assert.equal(roster.shipping.region, 'TX')
// §6.2 sizing: required, normalised, checked against the list
assert.deepEqual(roster.sizing, { tee: 'XL', brief: 'M', sock: 'L' })
const unsized = validateRoster({ shipping: roster.shipping, cadenceStart: '2026-11-01' }, now)
assert(!unsized.ok && (unsized as any).errors.length === 3)
assert(!validateRoster({ shipping: roster.shipping, sizing: { tee: 'XL', brief: 'M', sock: 'XXL' }, cadenceStart: '2026-11-01' }, now).ok)
assert(!validateRoster({ shipping: {}, cadenceStart: '2026-10-01' }, now).ok)
assert.deepEqual((validateRoster({ shipping: roster.shipping, sizing: roster.sizing, cadenceStart: '2026-10-01' }, now) as any).errors, ['FIRST ISSUE: NO EARLIER THAN 2026-11-01'])

// full path: USERSHIP -> PENDING -> ON_STRENGTH -> STEADY -> STAND DOWN -> USERSHIP
let r = emptyRecord('USERSHIP')
let payN = 0
const pay = () => 'pay ' + ++payN
const step = (e: any, ctx: any = {}) => {
  const x = applyEvent(r, e, { now, hasUsership: true, payment: pay(), ...ctx }); assert(x.ok, JSON.stringify(x)); r = (x as any).record
}
step('UPGRADE'); assert.equal(r.state, 'PENDING'); assert.equal(r.billing.amountCents, 0)
step('ROSTER_COMPLETE', { roster }); assert.equal(r.state, 'ON_STRENGTH')
assert.equal(r.billing.amountCents, BASIC_PRICE_CENTS); assert.equal(r.nextIssue, '2026-11-01')
assert.equal(monthlyTotalCents(r, 2000), 12000) // additive
assert(!applyEvent(r, 'ISSUE_DISPATCHED', { now, hasUsership: true, tracking: 'T1' }).ok) // not due
const due = new Date('2026-11-01T12:00:00Z')
assert(!applyEvent(r, 'ISSUE_DISPATCHED', { now: due, hasUsership: true }).ok) // tracking required
assert(/LAPSED/.test((applyEvent(r, 'ISSUE_DISPATCHED', { now: due, hasUsership: false, tracking: 'T' }) as any).error))
step('ISSUE_DISPATCHED', { now: due, tracking: '9400 1' }); assert.equal(r.state, 'STEADY_STATE')
assert.equal(r.issuesDispatched, 1); assert.equal(r.nextIssue, '2026-12-01'); assert.equal(r.dispatches[0].issue, 1)
assert(!applyEvent(r, 'ISSUE_DISPATCHED', { now: due, hasUsership: true, tracking: 'T2' }).ok) // next not due
step('ISSUE_DISPATCHED', { now: new Date('2026-12-02T00:00:00Z'), tracking: '9400 2' }); assert.equal(r.nextIssue, '2027-01-01')
assert.equal(addMonth('2026-12-01'), '2027-01-01')
// one payment, one box: required, case- and space-insensitive, still spent after stand down and rejoin
{
  const at = { now: new Date('2027-01-02T00:00:00Z'), hasUsership: true, tracking: 'T' }
  for (const payment of [undefined, '', '  ', 7 as any]) assert(/PAYMENT REF REQUIRED/.test((applyEvent(r, 'ISSUE_DISPATCHED', { ...at, payment }) as any).error))
  const used = r.dispatches[0].payment!; assert(used && r.paymentsUsed.length === 2)
  assert(/ALREADY USED/.test((applyEvent(r, 'ISSUE_DISPATCHED', { ...at, payment: ` ${used.toLowerCase().replace(' ', '   ')} ` }) as any).error))
  let q: any = r
  for (const [e, c] of [['STAND_DOWN', {}], ['UPGRADE', {}], ['ROSTER_COMPLETE', { roster }]] as any) q = (applyEvent(q, e, { ...at, now, ...c }) as any).record
  assert.equal(q.state, 'ON_STRENGTH'); assert(/ALREADY USED/.test((applyEvent(q, 'ISSUE_DISPATCHED', { ...at, payment: used }) as any).error))
}
// two S-2 screens, two months overdue: the second must not book the same box as the next issue
{
  const late = { now: new Date('2027-02-02T00:00:00Z'), hasUsership: true, tracking: 'T' }
  const a = applyEvent(r, 'ISSUE_DISPATCHED', { ...late, payment: 'S1', issue: 3 }) as any; assert(a.ok, a.error)
  assert.equal(a.record.nextIssue, '2027-02-01') // already due again
  assert(/ISSUE CHANGED: NEXT IS ISSUE 4/.test((applyEvent(a.record, 'ISSUE_DISPATCHED', { ...late, payment: 'S2', issue: 3 }) as any).error))
  assert(applyEvent(a.record, 'ISSUE_DISPATCHED', { ...late, payment: 'S2', issue: 4 }).ok)
}
// Usership lapsed while PENDING: no way ON STRENGTH, STAND DOWN still open
{
  const p = (applyEvent(emptyRecord('USERSHIP'), 'UPGRADE', { now, hasUsership: true }) as any).record
  assert(/USERSHIP \/ AI REQUIRED/.test((applyEvent(p, 'ROSTER_COMPLETE', { now, hasUsership: false, roster }) as any).error))
  assert(applyEvent(p, 'STAND_DOWN', { now, hasUsership: false }).ok)
}
// off strength, the tier follows the Usership tag, not what was stored; a ration state is kept
assert.equal(normalizeRecord(emptyRecord('USERSHIP'), 'NONE').state, 'NONE')
assert.equal(normalizeRecord(emptyRecord('NONE'), 'USERSHIP').state, 'USERSHIP')
assert.equal(normalizeRecord(r, 'NONE').state, 'STEADY_STATE')
// card + load engine
const card = manifestCard({ issue: 1, due: '2026-11-01', roster, next: '2026-12-01' })
assert(card.split('\n').every((l) => l.length <= CARD_COLS), 'card exceeds grid')
assert(card.includes('PASTE, TOOTH') && !card.includes('STICK, SUN'))
assert(card.includes('2 PR L') && card.includes('1 EA M'), card)
// a held line prints HOLD in place of the quantity, is not counted, and still fits the grid; a pre-sizing roster prints SIZE?, never a guess
const wide = manifestCard({ issue: 2, due: '2026-12-01', roster: { ...roster, sizing: { tee: 'XXL', brief: 'M', sock: 'L' }, holds: ['003'] }, next: '2027-01-01' })
assert(/SHIRT, TEE, COTTON, BLACK +HOLD\n/.test(wide) && !wide.includes('XXL') && wide.includes('LINES THIS ISSUE 7/23') && wide.includes('NOT IN THIS BOX') && wide.split('\n').every((l) => l.length <= CARD_COLS), wide)
assert(manifestCard({ issue: 2, due: '2026-12-01', roster: { ...roster, sizing: undefined }, next: '2027-01-01' }).includes('1 EA SIZE?'))
// LOT-FM-001 REV A §2.1 register: lines per service month
const PER_MONTH = [10, 8, 8, 7, 9, 7, 9, 7, 8, 8, 9, 6]
PER_MONTH.forEach((c, k) => assert.equal(issueLoad(k + 1).length, c, `MO ${k + 1}`))
assert.deepEqual(issueLoad(1).map((i) => i.line), ['001', '002', '004', '005', '007', '008', '012', '017', '022', '023'])
assert(issueLoad(6).some((i) => i.line === '019'))
// cycle repeats; ONLY lines (012, 015, 020) never reissue after cycle 1
assert.equal(issueLoad(13).length, 9); assert(!issueLoad(13).some((i) => i.line === '012'))
assert(!issueLoad(19).some((i) => i.line === '020')); assert(issueLoad(18).some((i) => i.line === '019'))
assert.equal(RATION_MANIFEST.length, 23)
// every line ships at least once in 12 issues
for (const i of RATION_MANIFEST) assert(Array.from({ length: 12 }, (_, k) => k + 1).some((n) => isIssued(i, n)), i.line)
// NEXT ISSUE on the card is the issue after this one, never the same date
const nc = nextIssueCard(r)!; assert(nc.includes('ISSUE 03') && nc.includes('2027-01-01') && nc.includes('NEXT ISSUE 2027-02-01'), nc)

// AMEND ROSTER: shipping/sizing change; state, cadence, count, billing, holds do not
const before = r
const am = amendRoster(r, { shipping: { ...roster.shipping, line1: '9 Secretplace' }, sizing: { ...roster.sizing!, tee: 'S' } }, now) as any
assert(am.ok, JSON.stringify(am))
assert.equal(am.record.roster.sizing.tee, 'S'); assert.equal(am.record.rosterRev, before.rosterRev + 1)
for (const k of ['state', 'billing', 'nextIssue', 'issuesDispatched', 'onceIssued'] as const) assert.deepEqual(am.record[k], before[k], k)
assert.equal(am.record.roster.cadenceStart, roster.cadenceStart); assert.deepEqual(am.record.roster.holds, roster.holds)
assert.equal(am.record.issueLog.at(-1).note, 'SHIPPING, TEE XL TO S'); assert(!/secretplace/i.test(JSON.stringify(am.record.issueLog)))
assert.deepEqual((amendRoster(r, { shipping: roster.shipping, sizing: roster.sizing }, now) as any).errors, ['NO CHANGE'])
assert(!amendRoster(r, { shipping: roster.shipping, sizing: { tee: 'Q' } }, now).ok)
assert(!amendRoster(emptyRecord('PENDING'), { shipping: roster.shipping, sizing: roster.sizing }, now).ok)
// a box packed from the old card is refused; the current card is accepted
const d3 = { now: new Date('2027-01-02T00:00:00Z'), hasUsership: true, tracking: 'T3', payment: 'PAY T3' }
assert(/ROSTER CHANGED/.test((applyEvent(am.record, 'ISSUE_DISPATCHED', { ...d3, rosterRev: before.rosterRev }) as any).error))
assert(applyEvent(am.record, 'ISSUE_DISPATCHED', { ...d3, rosterRev: am.record.rosterRev }).ok)
assert(nextIssueCard(am.record)!.includes('ROSTER REV 02'))

// HOLDS: S-2 sets the list; unknown line or old revision refused; an ONLY line held is not spent
{
  const fresh = { ...r, roster: { ...r.roster!, holds: [] }, issuesDispatched: 0, onceIssued: [] }
  const h = setHolds(fresh, ' 012, 005 005', fresh.rosterRev, now) as any
  assert(h.ok, h.error); assert.deepEqual(h.record.roster.holds, ['005', '012']); assert.equal(h.record.rosterRev, fresh.rosterRev + 1)
  assert.equal(h.record.issueLog.at(-1).note, '005 012')
  for (const bad of ['5', '005 024', 'soap']) assert(/NOT A LINE/.test((setHolds(fresh, bad, fresh.rosterRev, now) as any).error))
  assert(!setHolds(fresh, undefined, fresh.rosterRev, now).ok); assert(!setHolds(fresh, '', fresh.rosterRev, now).ok)
  assert(/ROSTER CHANGED/.test((setHolds(h.record, '', fresh.rosterRev, now) as any).error))
  assert(!setHolds(emptyRecord('USERSHIP'), '005', 0, now).ok)
  assert.deepEqual((setHolds(h.record, '', h.record.rosterRev, now) as any).record.roster.holds, [])
  const ship = { ...d3, payment: 'PAY HOLD' }
  assert(/ROSTER CHANGED/.test((applyEvent(h.record, 'ISSUE_DISPATCHED', { ...ship, rosterRev: fresh.rosterRev }) as any).error))
  assert.deepEqual((applyEvent(h.record, 'ISSUE_DISPATCHED', ship) as any).record.onceIssued, [])
  assert.deepEqual((applyEvent(fresh, 'ISSUE_DISPATCHED', ship) as any).record.onceIssued, ['012'])
}

// ONLY lines are issued once per operator, across STAND DOWN and rejoin
assert.deepEqual(r.onceIssued, ['012'])
{
  const go = (rec: any, e: any, c: any = {}) => { const x = applyEvent(rec, e, { now, hasUsership: true, payment: pay(), ...c }) as any; assert(x.ok, x.error); return x.record }
  let q = go(go(go(r, 'STAND_DOWN'), 'UPGRADE'), 'ROSTER_COMPLETE', { roster })
  assert(nextIssueCard(q)!.includes('ISSUE 01') && !nextIssueCard(q)!.includes('HANDLE, RAZOR'))
  assert(nextIssueCard(q)!.includes('LINES THIS ISSUE 8/23')) // 10, less the razor handle, less 005 on hold
  const seen: string[] = []
  for (let n = 1; n <= 12; n++) {
    seen.push(...issueLoad(n, q.onceIssued).filter((i) => i.once).map((i) => i.line))
    q = go(q, 'ISSUE_DISPATCHED', { now: new Date(q.nextIssue + 'T12:00:00Z'), tracking: 'T' })
  }
  assert.deepEqual(seen, ['015', '020']); assert.deepEqual(q.onceIssued, ['012', '015', '020'])
}
// a record stored before onceIssued existed derives it from its issue count
const legacy = { ...r, issuesDispatched: 3, onceIssued: undefined, rosterRev: undefined }
assert.deepEqual(normalizeRecord(legacy, 'NONE').onceIssued, ['012', '015']); assert.equal(normalizeRecord(legacy, 'NONE').rosterRev, 1)

step('STAND_DOWN'); assert.equal(nextIssueCard(r), null); assert.equal(r.state, 'USERSHIP'); assert.equal(r.billing.amountCents, 0)
assert.equal(r.roster, null); assert.equal(r.issueLog.length, 5)

// a roster with no sizes prints SIZE? and must not be dispatched
{
  const on = applyEvent(emptyRecord('PENDING'), 'ROSTER_COMPLETE', { now, hasUsership: true, roster: { ...roster, sizing: undefined } }) as any
  const due = { now: new Date(on.record.nextIssue + 'T12:00:00Z'), hasUsership: true, tracking: 'T', payment: 'P-UNSIZED' }
  assert.equal((applyEvent(on.record, 'ISSUE_DISPATCHED', due) as any).error, 'SIZES NOT ON ROSTER: DO NOT PACK')
  assert(applyEvent({ ...on.record, roster }, 'ISSUE_DISPATCHED', due).ok)
}

// guards
assert(!applyEvent(emptyRecord('NONE'), 'UPGRADE', { now, hasUsership: false }).ok)
assert(!applyEvent(emptyRecord('USERSHIP'), 'UPGRADE', { now, hasUsership: false }).ok)
assert.equal(transition('USERSHIP', 'STAND_DOWN'), null)
assert.equal(transition('PENDING', 'ISSUE_DISPATCHED'), null)
assert(!applyEvent(emptyRecord('PENDING'), 'ROSTER_COMPLETE', { now, hasUsership: true }).ok)

// envelope
assert(withinEnvelope(4000)); assert(!withinEnvelope(4001)); assert.equal(marginOf(10000, 4000), 0.6)

// quotes: live quote overrides estimate; status QUOTED only when all 23 are live
import { envelope, cogsStatus, unquotedLines, UNIT_COGS_CENTS } from '../../src/server/basics/cogs.ts'
import { isLive, type Quote } from '../../src/server/basics/quotes.ts'
const t0 = new Date('2026-10-20T00:00:00Z')
const mk = (u: number, on = '2026-10-19'): Quote => ({ supplier: 'S', unitCents: u, moq: 100, quotedOn: on, validDays: 30 })
assert.equal(cogsStatus(t0, {}), 'ESTIMATE'); assert.equal(unquotedLines(t0, {}).length, 23)
const all: Record<string, Quote> = {}
for (const i of RATION_MANIFEST) all[i.line] = mk(UNIT_COGS_CENTS[i.line])
assert.equal(cogsStatus(t0, all), 'QUOTED'); assert(envelope(t0, all).ok)
assert.equal(envelope(t0, all).worst.margin, envelope(t0, {}).worst.margin) // same unit costs -> same margin
assert(!isLive(mk(100, '2026-01-01'), t0)); assert.equal(cogsStatus(t0, { ...all, '012': mk(150, '2026-01-01') }), 'ESTIMATE') // expired
const hot = envelope(t0, { ...all, '012': mk(9000) }) // razor handle quoted at 90.00 breaches ceiling
assert(!hot.ok && /LANDED|MARGIN/.test(hot.breach!))
assert(!isLive(mk(0), t0))

// quote CSV intake
import { parseQuotesCsv, renderQuoteData } from '../../src/server/basics/quotes-csv.ts'
const ok = parseQuotesCsv('line,supplier,usd,moq,lead,valid,date\n# c\n001,Acme,0.95,500,14,60,2026-10-20\n002,Beta,0.40,1000,7,30,2026-10-21')
assert.deepEqual(ok.errors, []); assert.equal(ok.quotes['001'].unitCents, 95); assert.equal(ok.quotes['002'].validDays, 30)
assert(renderQuoteData(ok.quotes).includes('"unitCents": 95'))
const bad = parseQuotesCsv('099,X,1,1,1,1,2026-10-20\n001,,1,1,1,1,2026-10-20\n001,A,-1,1,1,1,2026-10-20\n001,A,1,0,1,1,2026-10-20\n001,A,1,1,1,1,20-10-2026\n001,A,1,1,1,1,2026-10-20\n001,A,1,1,1,1,2026-10-20')
assert.equal(bad.errors.length, 6); assert(bad.errors.some((e) => /DUPLICATE/.test(e)))

// Deliverability: only real months within the horizon, only USPS regions
const intake = (ship: object, cadenceStart = '2026-11-01') =>
  validateRoster({ shipping: { ...roster.shipping, ...ship }, sizing: roster.sizing, cadenceStart }, now) as any
for (const d of ['2026-13-01', '2027-00-01', '9999-01-01', '2027-11-01']) assert(!intake({}, d).ok, d)
assert(intake({}, '2027-10-01').ok) // last month of the 12-month horizon
assert(!intake({ region: 'ZZ' }).ok); assert(intake({ region: 'pr' }).ok)
// Card: the whole address prints on the grid, and a field cannot forge a card line
const longAddr = '12345 North Martin Luther King Junior Boulevard Building 7 Apartment 1204'
const lv = intake({ name: 'A\nISSUE 99\u2028X', line1: longAddr, line2: 'Q'.repeat(100) }); assert(lv.ok)
assert.equal(lv.roster.shipping.name, 'A ISSUE 99 X')
const lc = manifestCard({ issue: 1, due: '2026-11-01', roster: lv.roster, next: '2026-12-01' }).split('\n')
assert(lc.every((l) => l.length <= CARD_COLS)); assert(!lc.includes('ISSUE 99'))
assert(lc.map((l) => l.trim()).join(' ').includes(longAddr.toUpperCase()))
assert.equal(lc.join('').split('Q').length - 1, 100)

// §6.4: a paid issue ships before STAND DOWN completes
{
  const on = (applyEvent(emptyRecord('PENDING'), 'ROSTER_COMPLETE', { now, hasUsership: true, roster }) as any).record
  const dueNow = new Date(on.nextIssue + 'T12:00:00Z')
  const ship = (r: any, over: object = {}) => applyEvent(r, 'ISSUE_DISPATCHED', { now: dueNow, hasUsership: true, tracking: 'T', ...over }) as any
  assert(!confirmPayment(on, '', 1, now).ok); assert(!confirmPayment(on, 'P1', 2, now).ok); assert(!confirmPayment(emptyRecord('USERSHIP'), 'P1', 1, now).ok)
  const paid = (confirmPayment(on, ' p1 ', 1, now) as any).record
  assert.equal(paid.paid, 'P1'); assert(!confirmPayment(paid, 'P2', 1, now).ok)
  assert(!ship(paid, { payment: 'P2' }).ok) // one box, one payment
  const s1 = ship(paid).record
  assert.equal(s1.state, 'STEADY_STATE'); assert.equal(s1.paid, null); assert.deepEqual(s1.paymentsUsed, ['P1']); assert.equal(s1.dispatches[0].payment, 'P1')
  assert(!ship(s1).ok) // the next box is not covered by the last payment
  assert(!confirmPayment(s1, 'P1', 2, now).ok)

  const down = (applyEvent(paid, 'STAND_DOWN', { now, hasUsership: true }) as any).record
  assert.equal(down.state, 'ON_STRENGTH'); assert(down.finalIssue && down.roster && down.nextIssue)
  assert.equal(down.billing.amountCents, 0); assert.equal(down.billing.status, 'CANCELLED')
  assert(nextIssueCard(down)!.includes('NEXT ISSUE NONE')); assert(!nextIssueCard(down)!.includes('YOU ARE ON STRENGTH'))
  assert(!applyEvent(down, 'STAND_DOWN', { now, hasUsership: true }).ok)
  const off = ship(down, { hasUsership: false }).record // paid: ships even if the AI plan lapsed
  assert.equal(off.state, 'USERSHIP'); assert.equal(off.roster, null); assert.equal(off.nextIssue, null); assert.equal(off.finalIssue, false)
  assert.equal(off.issueLog.at(-1).to, 'USERSHIP'); assert.equal(off.issuesDispatched, 1)

  const voided = (voidPayment(down, 1, now) as any).record // refunded: nothing is owed
  assert.equal(voided.state, 'USERSHIP'); assert.equal(voided.roster, null); assert.deepEqual(voided.paymentsUsed, [])
  const fixed = (voidPayment(paid, 1, now) as any).record // typo: still on strength, reference reusable
  assert.equal(fixed.state, 'ON_STRENGTH'); assert(confirmPayment(fixed, 'P1', 1, now).ok); assert(!voidPayment(fixed, 1, now).ok)
}
// Tracking corrected after dispatch: only from the number on screen, ON or OFF STRENGTH
{
  const on = (applyEvent(emptyRecord('PENDING'), 'ROSTER_COMPLETE', { now, hasUsership: true, roster }) as any).record
  const dueNow = new Date(on.nextIssue + 'T12:00:00Z')
  const ship = (r: any, tracking: any, payment: string) => applyEvent(r, 'ISSUE_DISPATCHED', { now: dueNow, hasUsership: true, tracking, payment }) as any
  assert(!ship(on, 123, 'P').ok); assert(!ship(on, ' \n ', 'P').ok)
  const sent = ship(on, ' 1Z\nWRONG ', 'P').record
  assert.equal(sent.dispatches[0].tracking, '1Z WRONG')
  const fix = (r: any, issue: any, was: any, t: any) => correctTracking(r, issue, was, t, now) as any
  for (const [i, was, t] of [[2, '1Z WRONG', 'X'], [1, 'OLD', 'X'], [1, undefined, 'X'], [1, '1Z WRONG', ''], [1, '1Z WRONG', 5], [1, '1Z WRONG', '1Z WRONG ']] as any)
    assert(!fix(sent, i, was, t).ok, `${i} ${was} ${t}`)
  const off = (applyEvent(sent, 'STAND_DOWN', { now: dueNow, hasUsership: true }) as any).record
  for (const r of [sent, off]) {
    const f = fix(r, 1, '1Z WRONG', '1Z RIGHT').record
    assert.deepEqual(f, { ...r, dispatches: [{ ...r.dispatches[0], tracking: '1Z RIGHT' }], issueLog: f.issueLog }) // nothing else moves
    assert.equal(f.issueLog.at(-1).event, 'TRACKING_CORRECTED'); assert.equal(f.issueLog.length, r.issueLog.length + 1)
  }
  const later = { ...sent, dispatches: [{ ...sent.dispatches[0], ts: '2027-01-01T00:00:00Z' }] }
  assert.deepEqual(shippedRows([{ userId: 'a', record: off }, { userId: 'b', record: later }, { userId: 'c', record: on }]).map((r) => r.userId), ['b', 'a'])
}
console.log('basics-engine: ALL PASS')
