/**
 * Widget health tests — no server, database or browser needed.
 *
 * Usage: yarn test:widgets
 *
 * Covers the faults that once took down the System tab: a pattern that throws,
 * calls with missing arguments, and signals lost or crowded out in the store.
 * The daily SITREP is covered by widget-sitrep.cjs, in a browser.
 */

import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
// Must stay first: installs localStorage and seeds it before the stores load
import { memory, env as g } from './widget-health-env'
import * as qie from '../../src/client/stores/intentionEngine'
import dayjs from '../../src/client/utils/dayjs'

const HOUR = 60 * 60 * 1000
const SOURCES = [
  'mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'calculator', 'log',
  'energy', 'cohort', 'recipe', 'goals', 'qos', 'medical', 'resilience', 'badges', 'astrology',
]
const MOODS = ['calm', 'tired', 'anxious', 'hopeful', 'energized', 'overwhelmed']

const tests: Array<[string, () => void | Promise<void>]> = []
const test = (name: string, fn: () => void | Promise<void>) => tests.push([name, fn])

// Started first so it runs alongside the other tests
const typeCheck = new Promise<{ output: string; error: Error | null }>((resolve) =>
  execFile(
    'npx',
    ['tsc', '--noEmit', '-p', 'tsconfig.json'],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
    (error, stdout) => resolve({ output: stdout, error })
  )
)

async function main() {
  const { intentionEngine } = qie
  qie.setSignalOwner('confirmed') // nothing uploads until the account is known

  const setSignals = (signals: any[]) =>
    intentionEngine.set({ ...intentionEngine.get(), signals, lastAnalysis: 0, lastSyncedTimestamp: 0 })

  // analyzeIntentions() contains faults by design, so watch for the report
  const analyzeStrict = () => {
    const errors: unknown[][] = []
    const original = console.error
    console.error = (...args: unknown[]) => void errors.push(args)
    try {
      const patterns = qie.analyzeIntentions()
      assert.deepEqual(errors, [], 'a pattern threw during analysis')
      return patterns
    } finally {
      console.error = original
    }
  }

  test('stored signals load oldest-first without ambient noise', () => {
    assert.deepEqual(intentionEngine.get().signals.map((s) => s.signal), ['plan_set', 'calm'])
  })

  test('analysis survives a single signal', () => {
    setSignals([{ timestamp: Date.now() - 1000, source: 'mood', signal: 'calm' }])
    analyzeStrict()
  })

  test('analysis survives a dense week from every source', () => {
    const t = Date.now()
    setSignals(Array.from({ length: 1000 }, (_, i) => ({
      timestamp: t - (1000 - i) * 0.16 * HOUR,
      source: SOURCES[i % SOURCES.length],
      signal: i % SOURCES.length === 0 ? MOODS[i % MOODS.length] : 'plan_set',
      metadata: { wordCount: 60, level: 80 },
    })))
    const patterns = analyzeStrict()
    assert.ok(patterns.length > 0)
    for (const p of patterns) assert.ok(Number.isFinite(p.confidence), `${p.pattern} confidence`)
    assert.ok(qie.getOptimalWidget())
  })

  test('cohort classification returns the fields the widgets show', () => {
    const { signals, userState, recognizedPatterns } = intentionEngine.get()
    const cohort = qie.classifyPhysiologicalCohort(signals, userState, recognizedPatterns)
    assert.ok(cohort.archetype && cohort.dominantModule && cohort.directive)
  })

  test('at capacity the oldest signal goes and order holds', () => {
    qie.recordSignal('mood', 'calm')
    const { signals } = intentionEngine.get()
    assert.equal(signals.length, 1000)
    assert.equal(signals[999].signal, 'calm')
    assert.ok(signals.every((s, i) => i === 0 || signals[i - 1].timestamp <= s.timestamp))
  })

  test('a passive view counts once per window', () => {
    setSignals([])
    qie.recordPassiveSignal('selfcare', 'energy_low')
    qie.recordPassiveSignal('selfcare', 'energy_low')
    assert.equal(intentionEngine.get().signals.length, 1)
  })

  test('signals recorded during a sync are kept', async () => {
    setSignals([{ timestamp: Date.now() - 1000, source: 'mood', signal: 'calm' }])
    g.fetch = async () => {
      qie.recordSignal('journal', 'entry')
      return { ok: true, json: async () => ({ savedSignals: 1, totalSignals: 1 }) }
    }
    assert.equal(await qie.syncToServer(), true)
    assert.deepEqual(intentionEngine.get().signals.map((s) => s.signal), ['calm', 'entry'])
    assert.ok(Number(memory.get('intention-last-sync')) > 0)
  })

  test('signals stay queued when the server saved none', async () => {
    setSignals([{ timestamp: Date.now() - 1000, source: 'mood', signal: 'calm' }])
    g.fetch = async () => ({ ok: true, json: async () => ({ savedSignals: 0, totalSignals: 1 }) })
    const original = console.error
    console.error = () => {}
    try {
      assert.equal(await qie.syncToServer(), false)
    } finally {
      console.error = original
    }
    assert.equal(intentionEngine.get().lastSyncedTimestamp, 0)
  })

  test('1 January can belong to week 53 of the old year', () => {
    const d = dayjs('2027-01-01')
    assert.deepEqual([d.isoWeek(), d.isoWeekYear()], [53, 2026])
  })

  test('no undefined names or wrong argument counts in client code', async () => {
    // esbuild does not type-check, so these reach production as runtime crashes.
    // TS2304/2552: unknown name. TS2554: wrong number of arguments.
    const { output, error } = await typeCheck
    assert.ok(!error || output, `tsc did not run: ${error?.message}`)
    const fatal = output.split('\n').filter((l) => /error TS(2304|2552|2554):/.test(l))
    assert.deepEqual(fatal, [])
  })

  let failed = 0
  for (const [name, fn] of tests) {
    try {
      await fn()
      console.log(`PASS  ${name}`)
    } catch (e: any) {
      failed++
      console.log(`FAIL  ${name}\n      ${e.message}`)
    }
  }
  console.log(`\n${tests.length - failed}/${tests.length} passed`)
  process.exit(failed ? 1 : 0)
}

main()
