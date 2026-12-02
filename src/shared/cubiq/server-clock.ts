/**
 * CUBIQ(tm) Quantum Cube — server-time estimator, app reference (TypeScript).
 *
 * Spec:  docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R15.md §02-§03 (R14 D73 in code)
 * Test:  scripts/cubiq-r15-server-clock.ts (simulated network, B52 criterion)
 *
 * WHY (R14 F118): the platform writes every not_before on the SERVER's clock. The cube
 * must therefore run on the server's clock, never on the phone's OS clock. The app already
 * talks to the server; every HTTP response carries a `Date` header (RFC 9110, whole
 * seconds, truncated). This module turns those responses into an estimate of server time.
 *
 * HOW (R15 F125-F129):
 *   1. Each request gives an INTERVAL, not a point. With t0/t1 read on the phone's
 *      MONOTONIC clock just before sending and just after the response, and D the
 *      header's whole second, the server stamped some instant in [t0, t1] (mono) and that
 *      instant lies in [D, D + res) (server). So
 *          offset = server − mono  ∈  [D − t1,  D + res − t0].
 *      No symmetry assumption (half-RTT) is needed: the interval is true whatever the
 *      split between uplink and downlink.
 *   2. Intervals from many requests are combined with Marzullo's algorithm: the region
 *      covered by the most intervals. Because each request's second boundary falls at a
 *      different sub-second phase, the intersection of 1-second intervals shrinks to
 *      roughly one round trip. A stale Date (a caching proxy, a captive portal) gives an
 *      interval that does not overlap the others and is out-voted.
 *   3. Every interval is anchored to the monotonic clock, so a manual change of the
 *      phone's wall clock does not touch it. The one thing that breaks the anchor is a
 *      monotonic clock that PAUSES while the phone sleeps (platform-dependent). The guard:
 *      (wall − mono) is recorded with every sample; if it moves by more than
 *      `anchorJumpMs`, every sample is dropped and the estimator starts again. The check
     runs when a sample is added AND when an estimate is read (F130).
 *   4. No estimate, no sync. The app writes the cube's clock only when at least
 *      `minAgree` samples agree and the error bound is ≤ `maxBoundMs`. A cube that keeps
 *      its own RTC (±20 ppm EST) for a while is better than a cube given an unknown time.
 *
 * Pure, no imports, no I/O. Time values are milliseconds as plain numbers.
 */

export interface ClockSample {
  /** monotonic ms just before the request was sent */
  t0: number
  /** monotonic ms just after the response headers arrived */
  t1: number
  /** server time in ms since the epoch, as read from the response (e.g. Date.parse(Date)) */
  serverMs: number
  /** resolution of serverMs: 1000 for an HTTP Date header (truncated), 1 for a ms field */
  resMs: number
  /** phone wall clock (Date.now()) read at t1 — used only by the anchor guard */
  wallAtT1: number
}

export interface ServerClockOptions {
  /** drop samples older than this (mono ms) */
  maxAgeMs: number
  /** drop samples whose round trip exceeds this */
  maxRttMs: number
  /** keep at most this many samples (newest win) */
  maxSamples: number
  /** widen each interval by this drift allowance per unit age (phone mono vs server) */
  driftPpm: number
  /** a change in (wall − mono) bigger than this drops every sample (F128) */
  anchorJumpMs: number
  /** samples that must agree (overlap) before an estimate is given (F129) */
  minAgree: number
  /** largest half-width of the agreed region for which an estimate is given */
  maxBoundMs: number
}

export const SERVER_CLOCK_DEFAULTS: Readonly<ServerClockOptions> = Object.freeze({
  maxAgeMs: 2 * 3600_000,
  maxRttMs: 5_000,
  maxSamples: 64,
  driftPpm: 50,
  anchorJumpMs: 500,
  minAgree: 2,
  maxBoundMs: 1_000,
})

export interface ClockEstimate {
  /** server time ≈ mono + offsetMs */
  offsetMs: number
  /** half-width of the agreed region: |true offset − offsetMs| ≤ boundMs if the agreeing samples are honest */
  boundMs: number
  /** samples whose interval covers the agreed region */
  agree: number
  /** samples considered */
  n: number
}

/** offset interval [lo, hi] given by one sample, before drift widening (F125) */
export function sampleInterval(s: ClockSample): [number, number] {
  return [s.serverMs - s.t1, s.serverMs + s.resMs - s.t0]
}

/**
 * Marzullo's algorithm over closed intervals. Returns the first region covered by the most
 * intervals, with that count. Ties at a point (one interval ends exactly where another
 * starts) count as overlapping: starts sort before ends.
 */
export function marzullo(intervals: ReadonlyArray<readonly [number, number]>): { lo: number; hi: number; count: number } | null {
  if (intervals.length === 0) return null
  const edges: [number, number][] = []
  for (const [lo, hi] of intervals) {
    if (!(lo <= hi) || !Number.isFinite(lo) || !Number.isFinite(hi)) continue
    edges.push([lo, -1], [hi, +1])
  }
  if (edges.length === 0) return null
  edges.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let best = 0
  let cnt = 0
  let lo = 0
  let hi = 0
  for (let i = 0; i < edges.length; i++) {
    const [x, kind] = edges[i]
    if (kind === -1) {
      cnt++
      if (cnt > best) {
        best = cnt
        lo = x
        hi = edges[i + 1][0] // the next edge (there always is one: this interval's end)
      }
    } else {
      cnt--
    }
  }
  return { lo, hi, count: best }
}

export class ServerClock {
  private samples: ClockSample[] = []
  private anchor: number | null = null
  readonly opts: ServerClockOptions
  /** how many times the anchor guard has dropped the samples (diagnostic) */
  resets = 0

  constructor(opts: Partial<ServerClockOptions> = {}) {
    this.opts = { ...SERVER_CLOCK_DEFAULTS, ...opts }
  }

  /** Feed one request/response. Returns false if the sample was rejected. */
  add(s: ClockSample): boolean {
    const o = this.opts
    if (![s.t0, s.t1, s.serverMs, s.resMs, s.wallAtT1].every(Number.isFinite)) return false
    if (s.t1 < s.t0 || s.t1 - s.t0 > o.maxRttMs || s.resMs < 1) return false
    // samples that have aged out are dropped first, so a guard reset counts only real losses
    this.samples = this.samples.filter((x) => s.t1 - x.t1 <= o.maxAgeMs)
    const a = s.wallAtT1 - s.t1
    if (this.anchor !== null && Math.abs(a - this.anchor) > o.anchorJumpMs) {
      // F128: the wall clock stepped, or the monotonic clock paused. We cannot tell which,
      // so nothing measured against the old monotonic timeline is trusted.
      if (this.samples.length > 0) this.resets++
      this.samples = []
    }
    this.anchor = a
    this.samples.push(s)
    if (this.samples.length > o.maxSamples) this.samples.splice(0, this.samples.length - o.maxSamples)
    return true
  }

  /** Drop every sample (app restart, monotonic clock known to be new). */
  clear(): void {
    this.samples = []
    this.anchor = null
  }

  /** Samples currently held (diagnostic). */
  get size(): number {
    return this.samples.length
  }

  /**
   * Estimate at monotonic time `monoNow`. Null means: do not sync the cube.
   * Pass `wallNow` (Date.now() read with monoNow) so the anchor guard runs at READ time
   * too (F130): after a sleep that paused the monotonic clock, an offline session has no
   * new response to trip the guard, and pre-sleep samples would otherwise look fresh.
   */
  estimate(monoNow: number, wallNow?: number): ClockEstimate | null {
    const o = this.opts
    if (wallNow !== undefined && this.anchor !== null && Math.abs(wallNow - monoNow - this.anchor) > o.anchorJumpMs) {
      if (this.samples.length > 0) this.resets++
      this.clear()
      return null
    }
    this.samples = this.samples.filter((s) => monoNow - s.t1 <= o.maxAgeMs && s.t1 <= monoNow)
    const ivs: [number, number][] = this.samples.map((s) => {
      const [lo, hi] = sampleInterval(s)
      const w = ((monoNow - s.t0) * o.driftPpm) / 1e6
      return [lo - w, hi + w]
    })
    const m = marzullo(ivs)
    if (!m || m.count < o.minAgree) return null
    const boundMs = (m.hi - m.lo) / 2
    if (boundMs > o.maxBoundMs) return null
    return { offsetMs: (m.lo + m.hi) / 2, boundMs, agree: m.count, n: ivs.length }
  }

  /** Server time now, or null (no sync). */
  serverNow(monoNow: number, wallNow?: number): number | null {
    const e = this.estimate(monoNow, wallNow)
    return e ? monoNow + e.offsetMs : null
  }
}
