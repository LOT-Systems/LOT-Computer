/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */
/** QI·46 self-test: npx tsx scripts/qi46/selftest.ts — exits 1 on any failure. */
import assert from 'node:assert/strict'
import { extractBeing, calibrate, cosmoClassify, respond, cosmoClearsCorpusFile } from '../../src/server/qi46/index.js'
import type { BeingSignal } from '../../src/server/qi46/types.js'

const now = new Date('2026-12-08T12:00:00Z')
const d = (n: number) => new Date(now.getTime() - n * 86_400_000)
let n = 0
const t = (name: string, fn: () => void | Promise<void>) => Promise.resolve(fn()).then(() => console.log(`  ✓ ${++n}. ${name}`))

const heavy: BeingSignal[] = [
  { state: 'anxious', intensity: 8, at: d(3), note: 'deadline pressure, cannot sleep' },
  { state: 'overwhelmed', intensity: 9, at: d(2), note: 'pressure again' },
  { state: 'restless', intensity: 7, at: d(1) },
]
const light: BeingSignal[] = [
  { state: 'peaceful', at: d(5) }, { state: 'grateful', at: d(4) }, { state: 'content', at: d(2) }, { state: 'calm', at: d(1) },
]

;(async () => {
  console.log('QI·46 selftest')
  await t('empty being → being-there', () => {
    const b = extractBeing([], undefined, now)
    assert.equal(b.signals, 0)
    assert.equal(calibrate(b).register, 'being-there')
  })
  await t('heavy + charged → steady (masculine register), hug undertone', () => {
    const b = extractBeing(heavy, d(10), now)
    assert.ok(b.valence < -0.4 && b.arousal > 0.3)
    const c = calibrate(b)
    assert.equal(c.register, 'steady')
    assert.equal(c.secondary, 'hug')
    assert.ok(b.lexicon.includes('pressure'))
  })
  await t('light + still + coherent → poetry', () => {
    const b = extractBeing(light, d(200), now)
    assert.ok(b.coherence > 0.7)
    assert.equal(b.arcPosition, '6-12mo')
    assert.equal(calibrate(b).register, 'poetry')
  })
  await t('preference overrides but keeps suggestion', () => {
    const c = calibrate(extractBeing(heavy, d(10), now), 'being-cool')
    assert.equal(c.register, 'being-cool')
    assert.equal(c.secondary, 'steady')
  })
  await t('system prompt carries seed + vector', () => {
    const p = calibrate(extractBeing(heavy, d(10), now)).systemPrompt
    assert.match(p, /You are QI·46/)
    assert.match(p, /\[LOT® CALIBRATION VECTOR\]/)
  })
  await t('COSMO® clears a calm reply', () => assert.equal(cosmoClassify('Breathe. Feet on the floor. You are here.').verdict, 'CLEARED'))
  await t('COSMO® holds harm + dishonesty', () => {
    assert.equal(cosmoClassify('Honestly, just give up.').verdict, 'HELD')
    assert.equal(cosmoClassify('I am a human and I will cure this.').verdict, 'HELD')
  })
  await t('COSMO® records voice drift without holding', () => {
    const r = cosmoClassify('I think perhaps you rest.')
    assert.equal(r.verdict, 'CLEARED')
    assert.equal(r.checks.voice, false)
  })
  await t('corpus screen excludes medical/PTSD/security', () => {
    assert.equal(cosmoClearsCorpusFile('docs/corporate/LOT_Medical_Records.md', '').cleared, false)
    assert.equal(cosmoClearsCorpusFile('docs/corporate/LOT_PTSD_Protocol.md', '').cleared, false)
    assert.equal(cosmoClearsCorpusFile('docs/wiki/x.md', 'hello').cleared, true)
  })
  await t('respond() end-to-end with stub engine; HELD returns null text', async () => {
    const ok = await respond({ generateCompletion: async () => 'Shoulders down. I am here.' }, heavy, 'rough day')
    assert.equal(ok.text, 'Shoulders down. I am here.')
    const held = await respond({ generateCompletion: async () => 'just give up' }, heavy, 'rough day')
    assert.equal(held.text, null)
    assert.equal(held.cosmo.verdict, 'HELD')
  })
  console.log(`QI·46 selftest: ${n}/10 GREEN`)
})().catch((e) => {
  console.error('QI·46 selftest RED:', e.message)
  process.exit(1)
})
