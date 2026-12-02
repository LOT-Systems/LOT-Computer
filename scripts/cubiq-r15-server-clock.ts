/**
 * CUBIQ(tm) — R15 server-time sync check (R14 D73, B52 in simulation). Plain Node 22
 * (type stripping, no deps):
 *     node scripts/cubiq-r15-server-clock.ts [phones-per-row=100] [days=30]
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R15.md §02-§04.
 *
 *   1. Unit checks: sampleInterval(), marzullo() (ties, outliers, empty), ServerClock guard.
 *   2. Simulated phones: 8 rows (network × phone wall clock × monotonic behaviour), each
 *      `phones` phones × `days` days of real-looking app sessions. At every cube sync the
 *      cube's clock error against TRUE server time is measured for five time sources:
 *        P   phone OS wall clock (R13/R14 as shipped)
 *        L   last response only, Date midpoint, half round trip (the obvious app code)
 *        M   ServerClock, Date header (R15 proposal, D78)
 *        M'  ServerClock without the anchor guard (F128 ablation)
 *        X   ServerClock with a millisecond server-time header (D79 option)
 *   3. B52 criterion: |cube − server| ≤ 1 s at ≥ 99 % of syncs and ≤ 5 s at all of them.
 *      M must pass on every row. M must also never be outside its own stated bound
 *      on rows without stale responses (bound honesty).
 * Exit code 0 only if every check passes. Deterministic (seeded).
 */
import { ServerClock, marzullo, sampleInterval, type ClockSample } from '../src/shared/cubiq/server-clock.ts'

// --write-only-guard reproduces this cycle's first draft (guard checked only when a sample
// is added, F130). Used by the report to show the S8 failure; it is expected to FAIL.
const GUARD_AT_READ = !process.argv.includes('--write-only-guard')
process.argv = process.argv.filter((a) => a !== '--write-only-guard')
const PHONES = Number(process.argv[2] ?? 100)
const DAYS = Number(process.argv[3] ?? 30)
let failures = 0
const check = (ok: boolean, what: string) => {
  if (!ok) {
    failures++
    console.log(`  FAIL  ${what}`)
  }
}

// ---------------------------------------------------------------- 1. unit checks
{
  const s: ClockSample = { t0: 1000, t1: 1300, serverMs: 50_000, resMs: 1000, wallAtT1: 0 }
  const [lo, hi] = sampleInterval(s)
  check(lo === 48_700 && hi === 50_000, 'sampleInterval([1000,1300], D=50000) = [48700, 50000]')
  const m1 = marzullo([[0, 10], [5, 15], [8, 20]])
  check(!!m1 && m1.lo === 8 && m1.hi === 10 && m1.count === 3, 'marzullo three overlapping')
  const m2 = marzullo([[0, 10], [10, 20]])
  check(!!m2 && m2.lo === 10 && m2.hi === 10 && m2.count === 2, 'marzullo touching ends count as overlap')
  const m3 = marzullo([[0, 10], [2, 9], [3, 11], [500, 501]])
  check(!!m3 && m3.lo === 3 && m3.hi === 9 && m3.count === 3, 'marzullo out-votes an outlier')
  check(marzullo([]) === null && marzullo([[5, 1]]) === null, 'marzullo empty / inverted → null')
  check(marzullo([[NaN, 1], [0, Infinity]]) === null, 'marzullo non-finite → null')
  // guard: a 1 h jump of (wall − mono) drops the samples
  const c = new ServerClock()
  c.add({ t0: 0, t1: 100, serverMs: 10_000, resMs: 1000, wallAtT1: 5_000 })
  c.add({ t0: 400, t1: 500, serverMs: 10_000, resMs: 1000, wallAtT1: 5_400 })
  check(c.estimate(600) !== null, 'two agreeing samples → estimate')
  c.add({ t0: 900, t1: 1000, serverMs: 3_610_000, resMs: 1000, wallAtT1: 3_605_900 })
  check(c.resets === 1 && c.estimate(1100) === null, 'anchor jump drops samples; one sample → no estimate')
  const c1 = new ServerClock()
  c1.add({ t0: 0, t1: 100, serverMs: 10_000, resMs: 1000, wallAtT1: 0 })
  check(c1.estimate(200) === null, 'one sample → no estimate (minAgree 2)')
  // A caching proxy that serves the same Date again and again: identical D, requests 10 s
  // apart. Each interval is ~1 s wide and they move with t, so no two agree.
  const c3 = new ServerClock()
  for (let i = 0; i < 6; i++) c3.add({ t0: i * 10_000, t1: i * 10_000 + 100, serverMs: 10_000, resMs: 1000, wallAtT1: i * 10_000 + 100 })
  check(c3.estimate(60_000) === null, 'frozen Date (cached response) never agrees with itself')
  // F130: guard at read time. Two good samples, then the phone sleeps with mono paused:
  // mono barely moves, wall moves 3 h. No new sample arrives (offline).
  const c2 = new ServerClock()
  c2.add({ t0: 0, t1: 100, serverMs: 10_000, resMs: 1000, wallAtT1: 5_000 })
  c2.add({ t0: 400, t1: 500, serverMs: 10_000, resMs: 1000, wallAtT1: 5_400 })
  check(c2.estimate(700) !== null && c2.estimate(700, 5_000 + 3 * 3_600_000) === null, 'guard at read: paused mono → no estimate')
  check(!c1.add({ t0: 0, t1: 6_000, serverMs: 1, resMs: 1000, wallAtT1: 0 }), 'RTT > 5 s rejected')
  check(!c1.add({ t0: 10, t1: 5, serverMs: 1, resMs: 1000, wallAtT1: 0 }), 't1 < t0 rejected')
  check(!c1.add({ t0: 0, t1: 5, serverMs: NaN, resMs: 1000, wallAtT1: 0 }), 'NaN rejected')
  console.log(`1. UNIT        ${failures === 0 ? 'PASS' : 'FAIL'} (14 checks)`)
}

// ---------------------------------------------------------------- 2. simulation
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type R = () => number
const U = (r: R, a: number, b: number) => a + (b - a) * r()
const EXP = (r: R, mean: number) => -mean * Math.log(1 - r())

type Net = 'wifi' | 'lte' | 'bloat' | 'geo'
interface Row {
  id: string
  label: string
  net: Net
  wall: 'auto' | 'fast10' | 'steps'
  pausing: boolean // monotonic clock stops while the phone sleeps between sessions
  stale: number // fraction of responses whose Date is minutes-to-an-hour old
  offline: number // fraction of sessions with no network
}
const ROWS: Row[] = [
  { id: 'S1', label: 'wifi · auto time', net: 'wifi', wall: 'auto', pausing: false, stale: 0, offline: 0 },
  { id: 'S2', label: 'LTE · phone +10 min fast', net: 'lte', wall: 'fast10', pausing: false, stale: 0, offline: 0 },
  { id: 'S3', label: 'LTE · manual steps', net: 'lte', wall: 'steps', pausing: false, stale: 0, offline: 0 },
  { id: 'S4', label: 'bufferbloat uplink', net: 'bloat', wall: 'auto', pausing: false, stale: 0, offline: 0 },
  { id: 'S5', label: 'GEO satellite', net: 'geo', wall: 'auto', pausing: false, stale: 0, offline: 0 },
  { id: 'S6', label: 'LTE · mono pauses in sleep', net: 'lte', wall: 'auto', pausing: true, stale: 0, offline: 0 },
  { id: 'S7', label: 'hostile: 2 % stale Date + steps + pauses', net: 'lte', wall: 'steps', pausing: true, stale: 0.02, offline: 0 },
  { id: 'S8', label: '40 % sessions offline + pauses', net: 'lte', wall: 'fast10', pausing: true, stale: 0, offline: 0.4 },
]

function delays(r: R, net: Net): [number, number] {
  switch (net) {
    case 'wifi':
      return [8 + EXP(r, 12), 8 + EXP(r, 12)]
    case 'lte': {
      const spike = r() < 0.01 ? U(r, 300, 1500) : 0
      return [20 + EXP(r, 45) + spike, 20 + EXP(r, 45)]
    }
    case 'bloat': // uploads queue behind a big upstream transfer; downlink is clean
      return [20 + EXP(r, 450), 15 + EXP(r, 20)]
    case 'geo':
      return [280 + EXP(r, 40), 280 + EXP(r, 160)]
  }
}

const SRC = ['P', 'L', 'M', "M'", 'X'] as const
type Src = (typeof SRC)[number]
interface Acc { n: number; skip: number; errs: number[]; worst: number; overBound: number; resets: number }
const newAcc = (): Acc => ({ n: 0, skip: 0, errs: [], worst: 0, overBound: 0, resets: 0 })

function runPhone(row: Row, seed: number, acc: Record<Src, Acc>, drift: { worstM: number }) {
  const r = rng(seed)
  const monoPpm = U(r, -30, 30)
  const cubePpm = U(r, -20, 20)
  // phone wall clock error (ms) as a function of true time
  const steps: [number, number][] = []
  if (row.wall === 'steps') {
    let t = 0
    let e = 0
    while (t < DAYS * 86_400_000) {
      t += EXP(r, 3 * 86_400_000)
      e = r() < 0.4 ? 0 : (r() < 0.5 ? -1 : 1) * U(r, 60_000, 3_600_000)
      steps.push([t, e])
    }
  }
  const wallErr = (T: number) => {
    if (row.wall === 'auto') return 0
    if (row.wall === 'fast10') return 600_000 + (T / 86_400_000) * 1_000
    let e = 0
    for (const [t, v] of steps) if (t <= T) e = v
    return e
  }
  // sessions
  const sessions: { start: number; len: number; offline: boolean }[] = []
  for (let d = 0; d < DAYS; d++) {
    const k = 1 + Math.floor(r() * 6)
    for (let i = 0; i < k; i++) {
      const long = r() < 0.1
      sessions.push({
        start: d * 86_400_000 + U(r, 7, 23) * 3_600_000,
        len: long ? U(r, 30, 90) * 60_000 : U(r, 5, 11) * 60_000,
        offline: r() < row.offline,
      })
    }
  }
  sessions.sort((a, b) => a.start - b.start)

  const clocks: Record<'M' | "M'" | 'X', ServerClock> = {
    M: new ServerClock(),
    "M'": new ServerClock({ anchorJumpMs: Infinity }),
    X: new ServerClock(),
  }
  let last: ClockSample | null = null
  // monotonic clock: piecewise, frozen across some sleep gaps when row.pausing
  let monoBase = U(r, 1e6, 1e9)
  let segT = 0 // true time where the current segment starts
  const mono = (T: number) => monoBase + (T - segT) * (1 + monoPpm / 1e6)
  // cube clock per source: value at last sync and when
  const cube: Partial<Record<Src, { at: number; val: number }>> = {}
  let prevEnd = 0

  for (const s of sessions) {
    if (s.start < prevEnd) continue // overlapping sessions merge into the earlier one
    if (row.pausing && r() < 0.7) {
      // the phone slept through the gap: mono did not advance
      monoBase = mono(prevEnd)
      segT = s.start
    }
    // API traffic: a burst of 4 at open, then one every 15-40 s
    const calls: number[] = []
    if (!s.offline) {
      for (let i = 0; i < 4; i++) calls.push(s.start + U(r, 0, 800))
      for (let t = s.start + U(r, 15_000, 40_000); t < s.start + s.len; t += U(r, 15_000, 40_000)) calls.push(t)
    }
    const responses = calls
      .map((T) => {
        const [up, dn] = delays(r, row.net)
        const proc = U(r, 5, 60)
        const stamp = T + up + proc
        const back = stamp + dn
        const stale = r() < row.stale ? U(r, 60_000, 3_600_000) : 0
        return { T, stamp, back, stale }
      })
      .sort((a, b) => a.back - b.back)
    let ri = 0
    const feed = (upTo: number) => {
      while (ri < responses.length && responses[ri].back <= upTo) {
        const q = responses[ri++]
        const base = {
          t0: mono(q.T),
          t1: mono(q.back),
          wallAtT1: q.back + wallErr(q.back),
        }
        const dateS: ClockSample = { ...base, serverMs: Math.floor((q.stamp - q.stale) / 1000) * 1000, resMs: 1000 }
        clocks.M.add(dateS)
        clocks["M'"].add(dateS)
        clocks.X.add({ ...base, serverMs: Math.round(q.stamp - q.stale), resMs: 1 })
        if (dateS.t1 - dateS.t0 <= 5_000) last = dateS
      }
    }
    // cube syncs: at open + 2 s, retried every 30 s until one succeeds, then every 15 min
    const syncTimes: number[] = []
    for (let t = s.start + 2_000; t < s.start + s.len; t += 30_000) syncTimes.push(t)
    const done: Partial<Record<Src, number>> = {}
    for (const Ts of syncTimes) {
      feed(Ts)
      const m = mono(Ts)
      const ble = U(r, 8, 60) // BLE write latency: the cube receives the value this much later
      for (const src of SRC) {
        const prev = done[src]
        if (prev !== undefined && Ts - prev < 15 * 60_000) continue
        let v: number | null
        let bound = Infinity
        if (src === 'P') v = Ts + wallErr(Ts)
        else if (src === 'L') v = last ? last.serverMs + last.resMs / 2 + (m - (last.t0 + last.t1) / 2) : null
        else {
          const c = clocks[src]
          const e = c.estimate(m, GUARD_AT_READ ? Ts + wallErr(Ts) : undefined)
          v = e ? m + e.offsetMs : null
          if (e) bound = e.boundMs
        }
        if (v === null) {
          if (prev === undefined && Ts + 30_000 >= s.start + s.len) acc[src].skip++ // never synced this session
          continue
        }
        done[src] = Ts
        // the cube applies v at Ts + ble; its error at that instant is v − (Ts + ble)
        const err = v - (Ts + ble)
        acc[src].n++
        acc[src].errs.push(Math.abs(err))
        acc[src].worst = Math.max(acc[src].worst, Math.abs(err))
        if (Math.abs(v - Ts) > bound + 1e-6) acc[src].overBound++
        // drift check for M: before overwriting, how wrong had the cube become?
        if (src === 'M' && cube.M) {
          const drifted = cube.M.val + (Ts - cube.M.at) * (1 + cubePpm / 1e6) - Ts
          drift.worstM = Math.max(drift.worstM, Math.abs(drifted))
        }
        cube[src] = { at: Ts + ble, val: v + 0 }
      }
    }
    prevEnd = s.start + s.len
  }
  acc.M.resets += clocks.M.resets
}

const pct = (xs: number[], p: number) => {
  if (xs.length === 0) return NaN
  const a = Float64Array.from(xs).sort()
  return a[Math.min(a.length - 1, Math.floor(p * a.length))]
}
const fmt = (ms: number) =>
  !Number.isFinite(ms) ? '—' : ms < 1000 ? `${ms.toFixed(0)} ms` : ms < 120_000 ? `${(ms / 1000).toFixed(1)} s` : `${(ms / 60_000).toFixed(0)} min`

console.log(`2. SIMULATION  ${ROWS.length} rows × ${PHONES} phones × ${DAYS} days`)
console.log('   row  source   syncs   skipped   ≤1 s     p99        worst      B52')
let seed = 0x15c0be
for (const row of ROWS) {
  const acc = Object.fromEntries(SRC.map((k) => [k, newAcc()])) as Record<Src, Acc>
  const drift = { worstM: 0 }
  for (let p = 0; p < PHONES; p++) runPhone(row, seed++, acc, drift)
  console.log(`   ${row.id}   ${row.label}`)
  for (const src of SRC) {
    const a = acc[src]
    const within = a.errs.filter((e) => e <= 1000).length / Math.max(1, a.n)
    const pass = a.n > 0 && within >= 0.99 && a.worst <= 5000
    console.log(
      `        ${src.padEnd(3)}   ${String(a.n).padStart(7)} ${String(a.skip).padStart(8)}   ${(within * 100).toFixed(2).padStart(6)} %  ${fmt(pct(a.errs, 0.99)).padStart(9)}  ${fmt(a.worst).padStart(9)}    ${pass ? 'pass' : 'FAIL'}`,
    )
    if (src === 'M') {
      check(pass, `${row.id} M meets B52`)
      if (row.stale === 0) check(a.overBound === 0, `${row.id} M bound honesty (${a.overBound} syncs outside bound)`)
    }
    if (src === 'X') check(pass, `${row.id} X meets B52`)
  }
  console.log(`        M: anchor resets ${acc.M.resets}, syncs outside stated bound ${acc.M.overBound}, worst cube drift before re-sync ${fmt(drift.worstM)}`)
}

console.log(failures === 0 ? 'RESULT: PASS' : `RESULT: FAIL (${failures})`)
process.exit(failures === 0 ? 0 : 1)
