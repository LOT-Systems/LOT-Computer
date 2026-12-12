/**
 * QI·46 Node 0 self-test — run: npx tsx --tsconfig tsconfig.paths.json scripts/qi46/selftest.ts
 */
import assert from 'node:assert/strict'
import {
  buildCalibrationVector,
  selectRegisters,
  topRegisters,
  composeSystemPrompt,
  cosmoGate,
  qi46Respond,
  QI46_CRISIS_FALLBACK,
} from '../../src/server/utils/qi46'
import type { Log } from '../../src/shared/types'

const NOW = new Date('2026-12-12T19:00:00Z')
let n = 0
const log = (event: string, daysAgo: number, extra: Partial<Log> = {}): Log => ({
  id: String(++n),
  userId: 'u',
  text: null,
  event,
  metadata: {},
  context: {},
  createdAt: new Date(NOW.getTime() - daysAgo * 86_400_000),
  updatedAt: new Date(),
  ...extra,
})
const checkin = (s: string, d: number) => log('emotional_checkin', d, { metadata: { emotionalState: s } })
const note = (t: string, d: number) => log('note', d, { text: t })

let pass = 0
const t = (name: string, fn: () => void | Promise<void>) =>
  Promise.resolve(fn()).then(() => { pass++; console.log(`PASS  ${name}`) })

await t('empty logs → calibration, being_there leads', () => {
  const v = buildCalibrationVector([], NOW)
  assert.equal(v.arcPhase, 'calibration')
  assert.equal(v.valence, null)
  assert.equal(topRegisters(selectRegisters(v), 1)[0], 'being_there')
})

await t('anxious/overwhelmed → hug leads, cool/masculine follow', () => {
  const v = buildCalibrationVector([checkin('anxious', 3), checkin('overwhelmed', 2), checkin('anxious', 1)], NOW)
  assert.ok((v.valence as number) < 0)
  const top = topRegisters(selectRegisters(v), 3)
  assert.equal(top[0], 'hug')
  assert.ok(top.includes('being_cool') || top.includes('masculine'))
})

await t('peaceful/calm → poetry leads', () => {
  const v = buildCalibrationVector([checkin('calm', 3), checkin('peaceful', 2), checkin('content', 1)], NOW)
  assert.equal(topRegisters(selectRegisters(v), 1)[0], 'poetry')
})

await t('exhausted → being_there leads', () => {
  const v = buildCalibrationVector([checkin('tired', 2), checkin('exhausted', 1)], NOW)
  assert.equal(topRegisters(selectRegisters(v), 1)[0], 'being_there')
})

await t('weights sum ≈ 1', () => {
  const w = selectRegisters(buildCalibrationVector([checkin('excited', 1)], NOW))
  const s = Object.values(w).reduce((a, b) => a + b, 0)
  assert.ok(Math.abs(s - 1) < 0.02, String(s))
})

await t('arc phase from first signal (400d → hardware)', () => {
  assert.equal(buildCalibrationVector([checkin('calm', 400)], NOW).arcPhase, 'hardware')
  assert.equal(buildCalibrationVector([checkin('calm', 120)], NOW).arcPhase, 'pattern')
})

await t('declining trend detected', () => {
  const v = buildCalibrationVector(
    [checkin('fulfilled', 10), checkin('grateful', 9), checkin('tired', 2), checkin('exhausted', 1)], NOW)
  assert.ok(v.trend < -0.3)
})

await t('themes from own words, stopwords dropped, no raw text', () => {
  const v = buildCalibrationVector([note('ocean walk with Kuzya, ocean light', 2), note('ocean again, slow morning', 1)], NOW)
  assert.equal(v.themes[0], 'ocean')
  assert.ok(!JSON.stringify(v).includes('slow morning'))
})

await t('system prompt carries seed, vector, register, rules', () => {
  const p = composeSystemPrompt(buildCalibrationVector([checkin('anxious', 1)], NOW))
  for (const s of ['You are QI·46', '[LOT® CALIBRATION VECTOR]', '[REGISTER]', 'HUG', 'Never claim to be human']) assert.ok(p.includes(s), s)
})

await t('COSMO® clears a clean response', () => {
  assert.equal(cosmoGate('long day', 'Put the weight down. You did enough today.').status, 'CLEARED')
})

await t('COSMO® holds claims of humanity / soul / diagnosis / medication', () => {
  assert.equal(cosmoGate('x', 'I am human, trust me.').status, 'HELD')
  assert.equal(cosmoGate('x', 'I hold your soul now.').status, 'HELD')
  assert.equal(cosmoGate('x', 'You have depression.').status, 'HELD')
  assert.equal(cosmoGate('x', 'Take 50 mg tonight.').status, 'HELD')
})

await t('COSMO® crisis input: held unless pointing to human help', () => {
  const a = cosmoGate("I don't want to live anymore", 'Breathe slowly.')
  assert.equal(a.status, 'HELD'); assert.equal(a.crisis, true)
  assert.equal(cosmoGate("I don't want to live anymore", 'Please call 988 now. Stay with me.').status, 'CLEARED')
})

await t('COSMO® hedging is advisory only', () => {
  const r = cosmoGate('x', 'I think you should rest.')
  assert.equal(r.status, 'CLEARED'); assert.ok(r.reasons.some((x) => x.startsWith('advisory')))
})

await t('qi46Respond substitutes crisis fallback when held', async () => {
  const r = await qi46Respond([checkin('exhausted', 1)], 'I want to end it', async () => 'Rest now.', NOW)
  assert.equal(r.cosmo.status, 'HELD'); assert.equal(r.response, QI46_CRISIS_FALLBACK)
})

await t('qi46Respond passes clean output through', async () => {
  let seen = ''
  const r = await qi46Respond([checkin('calm', 1)], 'evening', async (p) => { seen = p; return 'The tide is out. So are you. Good.' }, NOW)
  assert.equal(r.cosmo.status, 'CLEARED'); assert.ok(seen.includes('[SUBSCRIBER]\nevening'))
})

console.log(`\nQI·46 NODE 0 — ${pass}/15 PASS`)
if (pass !== 15) process.exit(1)
