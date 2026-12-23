/**
 * CUBIQ(tm) Quantum Cube — platform walk check (R23 D123, R24 D126, R25 D130, R26 D132/D133, R27/R28 D134, R28 D136, R29 D139, R30 D141/D143). Plain TypeScript, no deps; runs
 * under Node 22 type stripping:   node src/shared/cubiq/walk-apron.ts   (self-test, exit 0 = pass)
 * Spec: docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0-R24.md §03-§04.
 *
 * Before the platform sends a v.2 walk (legs, R23 cubiq_walk_cfg) it must know two things about the
 * surface, from the cube's ToF map or the operator's surface setup:
 *
 *   APRON  free space straight ahead of every bend, on the INCOMING heading, over the cube's width,
 *          measured from the cube's front face at the bend. R23 F198/F199: a cube that arrives at a bend
 *          facing something closer than the HOP runway (85 mm) cannot turn at all; ≥ 185 mm ahead of
 *          the bend gave 0 stuck walks in 20,000 (40 mm strides in, 20 mm out).
 *   SIDE   the gap between the band the cube sweeps along each leg (45 mm wide) and the nearest
 *          obstacle beside it. R24 F204 sets the minimum.
 *
 * Where either fails, the platform moves the bend, picks another route, or ends the walk before the bend
 * (D123). The check is geometry only: it never talks to the cube and changes nothing in the contract.
 *
 * Frame: surface, millimetres, x right, y away from the operator; headings in radians, CCW.
 * Obstacles are axis-aligned boxes (footprints). The surface edge counts as an obstacle (a cube that
 * leaves the surface has fallen, R06).
 */

export type Pt = { x: number; y: number }
export type Box = { x0: number; y0: number; x1: number; y1: number; name?: string }
export type WalkPlan = { start: Pt; wp: Pt[] }
export type Limits = {
  apronMm: number // R23 D123
  sideMm: number // R24 D126
  cubeHalfMm: number // R02: 45 mm cube
  lookMm: number // ToF range used for the apron (R05: 400 mm multizone)
}

export const CUBIQ_WALK_LIMITS: Limits = { apronMm: 185, sideMm: 25, cubeHalfMm: 22.5, lookMm: 400 }

/** R25 F205/F213: the runway cone. A heading swing of `weaveDeg` toward the side brings an obstacle `g` mm
 *  beside the swept band into the ToF band within the runway when (runway + half) · sin(weave) ≥ g. */
export function coneSideGapMm(runwayMm: number, weaveDeg: number, halfMm = 22.5): number {
  return (runwayMm + halfMm) * Math.sin((weaveDeg * Math.PI) / 180)
}

/** R25 D130: limits for a cube whose firmware steers with the fixed 40 mm aim length (cubiq_trav_cfg.ref_um
 *  = 40,000). The platform uses these only when the cube reports that capability; otherwise the R24 limits. */
export const CUBIQ_WALK_LIMITS_FIXED_AIM: Limits = { ...CUBIQ_WALK_LIMITS, sideMm: 21 }

/** R26 D132/D133: the side gap measured per leg-2 stride (100,000 walks per cell, σ 1-2°, apron 185; the R24
 *  rule: ≤ 2 stuck per 100,000 and 0 contacts at that gap and every wider one). `null` = no gap up to 25 mm
 *  passes: the platform must not send that stride under that aim law. Per hop below 20 mm: 15 mm leaves 3
 *  blocked stops at 25 mm (σ 2°); 10 mm needs ~54 flights a walk (18 pivots) and overruns the harness budget. */
export const CUBIQ_SIDE_GAP_BY_STRIDE_MM: Record<number, { perHop: number | null; fixedAim: number }> = {
  10: { perHop: null, fixedAim: 19 },
  15: { perHop: null, fixedAim: 20 },
  20: { perHop: 25, fixedAim: 21 },
  30: { perHop: 25, fixedAim: 20 },
}

/** R26 D133: may the platform send a walk on `strideMm` strides under this aim law, and with what side gap?
 *  Only measured strides are answered; anything else returns null (not measured = not allowed). The single
 *  profile numbers (25 / 21) cover every allowed stride, so checkWalk() keeps using them (D132). */
export function sideGapForStride(strideMm: number, fixedAim: boolean): number | null {
  const row = CUBIQ_SIDE_GAP_BY_STRIDE_MM[strideMm]
  if (!row) return null
  return fixedAim ? row.fixedAim : row.perHop
}

/** R27 F223/D134: the fixed-aim side gap depends on how well the cube knows where it is. The residual stuck
 *  walks at 17-21 mm are position-estimate tails (ToF fix σ, harness EST 5 mm): a 7-10 mm cross-track error
 *  makes the aim law turn the cube toward the neighbour, which is then ahead inside the HOP runway. Measured
 *  (12 cells × 100,000 per row, σ 1-2°, apron 185): ToF σ 5 mm → 21 mm (pooled 7 stuck / 1.2 M; 95 at 17 mm);
 *  ToF σ 2.5 mm → 17 mm (pooled 4 / 1.2 M at 17, 0 at 21; nothing below 17 measured). Keyed by the largest σ
 *  the row was measured at; a cube reporting a σ above 5 mm (or none) gets null: not measured = not allowed. */
export const CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM: ReadonlyArray<{ tofSigmaMm: number; sideMm: number }> = [
  { tofSigmaMm: 2.5, sideMm: 17 },
  { tofSigmaMm: 5, sideMm: 21 },
  // R28 F227: the line at five points (2.5 / 3.5 / 5 / 6 / 7 mm × gaps 17-29, 240 cells × 100,000). 3.5 mm already
  // needs 21 (17 mm: 4 stuck at 10 mm σ 2°); 6 and 7 mm need 25 (21 mm: 14 / 38 pooled, up to 10 in a cell).
  // Above 7 nothing measured: refused. At 6-7 mm ~0.03-0.36 % of walks also stop at the start (corridor, R28 F229).
  { tofSigmaMm: 7, sideMm: 25 },
]

/** R27 D134 (R28: rows to 7 mm): fixed-aim side gap for a cube whose ToF position σ has been measured (B73). `undefined` σ means
 *  "not reported": the platform keeps the 5 mm EST assumption (21 mm), as R25/R26. */
export function fixedAimSideForTof(tofSigmaMm?: number): number | null {
  if (tofSigmaMm === undefined) return CUBIQ_WALK_LIMITS_FIXED_AIM.sideMm
  if (!(tofSigmaMm >= 0)) return null
  const row = CUBIQ_FIXED_AIM_SIDE_BY_TOF_MM.find((r) => tofSigmaMm <= r.tofSigmaMm)
  return row ? row.sideMm : null
}

/** R29 F236: the side gap when part of the ToF error LASTS the whole walk (a surface that shifts every fix the same
 *  way). Averaging fixes cannot shrink that part and the cube cannot see it. Each row is one measured pair: the random
 *  σ left after averaging, and the lasting σ, both per axis (1.2 M walks per row; contacts, not only stops, fail below). */
export const CUBIQ_SIDE_BY_LASTING_MM: ReadonlyArray<{ lastingMm: number; randomMm: number; sideMm: number }> = [
  { lastingMm: 3.5, randomMm: 3.0, sideMm: 25 },
  { lastingMm: 4.9, randomMm: 2.4, sideMm: 29 },
  // 7 mm lasting with no random error at all passes at 33 mm. No real cube has zero random error: not a row.
]

/** randomMm: σ of one fix about its own pose's mean. lastingMm: σ of the pose means about the truth. fixes: how many
 *  are averaged before every flight (cubiq_walk_cfg.rest_look). null = refuse the walk. */
export function fixedAimSideForErrors(randomMm: number, lastingMm: number, fixes = 1): number | null {
  if (!(randomMm >= 0) || !(lastingMm >= 0) || !Number.isInteger(fixes) || fixes < 1 || fixes > 16) return null
  const left = randomMm / Math.sqrt(fixes)
  if (lastingMm === 0) return fixedAimSideForTof(left)
  const row = CUBIQ_SIDE_BY_LASTING_MM.find((r) => lastingMm <= r.lastingMm && left <= r.randomMm)
  return row ? row.sideMm : null
}

/** R30 F239-F241: the side gap when the cube has referenced itself on its pad (cubiq_walk_pad_look, 16 fixes) and
 *  averages 4 fixes before every flight. What is left is not the lasting error but how much it CHANGES between the pad
 *  and the walk: differMm = σ of (error at the walk's far end − error at the pad), per axis, from the B73 ruler test.
 *  placeMm = σ between where the pad is and where the map says, measured with something other than this cube.
 *  Rows: 1.2 M walks each, lasting σ 4.95 mm, random σ 4.95 mm per fix, placement 1.1 mm, walk reach 482 mm. */
export const CUBIQ_SIDE_WITH_PAD_MM: ReadonlyArray<{ differMm: number; sideMm: number }> = [
  { differMm: 2.3, sideMm: 21 }, // shared over ~1000 mm: 0 stuck
  { differMm: 4.2, sideMm: 25 }, // ~500 mm: at 21 mm one cell had 3 stuck against a limit of 2
  { differMm: 6.4, sideMm: 29 }, // ~250 mm: the pad gains nothing over R29's 29 mm
]

/** null = refuse the walk. Outside the measured inputs the answer is always null. */
export function fixedAimSideWithPad(e: { randomMm: number; lastingMm: number; differMm: number; placeMm: number; reachMm: number }): number | null {
  if (![e.randomMm, e.lastingMm, e.differMm, e.placeMm, e.reachMm].every((v) => v >= 0)) return null
  if (e.randomMm > 4.9 || e.lastingMm > 4.9 || e.placeMm > 1.1 || e.reachMm > 480) return null
  const row = CUBIQ_SIDE_WITH_PAD_MM.find((q) => e.differMm <= q.differMm)
  return row ? row.sideMm : null
}

export interface BendReport {
  bend: number
  at: Pt
  apronMm: number
  blocker: string | null
  ok: boolean
}
export interface LegReport {
  leg: number
  sideMm: number
  nearest: string | null
  ok: boolean
}
export interface WalkCheck {
  ok: boolean
  bends: BendReport[]
  legs: LegReport[]
  violations: string[]
}

const corners = (b: Box): Pt[] => [
  { x: b.x0, y: b.y0 },
  { x: b.x1, y: b.y0 },
  { x: b.x1, y: b.y1 },
  { x: b.x0, y: b.y1 },
]

/** Clip a convex polygon to a half-plane a·s + b·l + c ≥ 0 in (s, l) coordinates (Sutherland–Hodgman). */
function clip(poly: [number, number][], a: number, b: number, c: number): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]
    const q = poly[(i + 1) % poly.length]
    const fp = a * p[0] + b * p[1] + c
    const fq = a * q[0] + b * q[1] + c
    if (fp >= 0) out.push(p)
    if (fp >= 0 !== fq >= 0) {
      const t = fp / (fp - fq)
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])])
    }
  }
  return out
}

/**
 * Free distance from the cube's front face along `heading`, over the band the cube sweeps (± half),
 * to the first obstacle or to the surface edge. Capped at lim.lookMm (the ToF cannot see further).
 * Exact for boxes: each box is moved into the (s along, l across) frame, clipped to |l| ≤ half, and the
 * nearest s of what remains is the hit.
 */
export function apronAhead(at: Pt, heading: number, obstacles: Box[], surface: Box | null, lim = CUBIQ_WALK_LIMITS): {
  mm: number
  blocker: string | null
} {
  const c = Math.cos(heading)
  const s = Math.sin(heading)
  const h = lim.cubeHalfMm
  let best = lim.lookMm + h
  let blocker: string | null = null
  for (const b of obstacles) {
    let poly: [number, number][] = corners(b).map((p) => {
      const dx = p.x - at.x
      const dy = p.y - at.y
      return [dx * c + dy * s, -dx * s + dy * c]
    })
    poly = clip(poly, 0, 1, h) // l ≥ −h
    poly = clip(poly, 0, -1, h) // l ≤ h
    poly = clip(poly, 1, 0, 0) // s ≥ 0: only what is ahead of the cube's centre
    if (poly.length === 0) continue
    const m = Math.min(...poly.map((p) => p[0]))
    if (m < best) {
      best = m
      blocker = b.name ?? 'obstacle'
    }
  }
  if (surface) {
    // the band leaves the surface where its centre line or either side line crosses the edge
    for (const l of [-h, 0, h]) {
      const px = at.x - l * s
      const py = at.y + l * c
      const ts: number[] = []
      if (c > 1e-12) ts.push((surface.x1 - px) / c)
      if (c < -1e-12) ts.push((surface.x0 - px) / c)
      if (s > 1e-12) ts.push((surface.y1 - py) / s)
      if (s < -1e-12) ts.push((surface.y0 - py) / s)
      const t = Math.min(...ts)
      if (t < best) {
        best = t
        blocker = 'surface edge'
      }
    }
  }
  return { mm: Math.max(0, Math.min(lim.lookMm, best - h)), blocker }
}

function segPt(a: Pt, b: Pt, p: Pt): number {
  const vx = b.x - a.x
  const vy = b.y - a.y
  const L2 = vx * vx + vy * vy
  const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / L2))
  return Math.hypot(a.x + t * vx - p.x, a.y + t * vy - p.y)
}

function boxPt(b: Box, p: Pt): number {
  const dx = Math.max(b.x0 - p.x, 0, p.x - b.x1)
  const dy = Math.max(b.y0 - p.y, 0, p.y - b.y1)
  return Math.hypot(dx, dy)
}

function segCrossesBox(a: Pt, b: Pt, bx: Box): boolean {
  // Liang–Barsky
  let t0 = 0
  let t1 = 1
  const dx = b.x - a.x
  const dy = b.y - a.y
  const ps = [-dx, dx, -dy, dy]
  const qs = [a.x - bx.x0, bx.x1 - a.x, a.y - bx.y0, bx.y1 - a.y]
  for (let i = 0; i < 4; i++) {
    if (ps[i] === 0) {
      if (qs[i] < 0) return false
    } else {
      const r = qs[i] / ps[i]
      if (ps[i] < 0) t0 = Math.max(t0, r)
      else t1 = Math.min(t1, r)
    }
  }
  return t0 <= t1
}

/** Gap between the band a cube sweeps along the leg a→b (centre line ± half) and a box; 0 if they meet. */
export function sideGap(a: Pt, b: Pt, box: Box, lim = CUBIQ_WALK_LIMITS): number {
  if (segCrossesBox(a, b, box)) return 0
  const d = Math.min(boxPt(box, a), boxPt(box, b), ...corners(box).map((p) => segPt(a, b, p)))
  return Math.max(0, d - lim.cubeHalfMm)
}

/** The D123 / D126 check the platform runs before it sends a walk. */
export function checkWalk(plan: WalkPlan, obstacles: Box[], surface: Box | null, lim = CUBIQ_WALK_LIMITS): WalkCheck {
  const pts = [plan.start, ...plan.wp]
  const bends: BendReport[] = []
  const legs: LegReport[] = []
  const violations: string[] = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    let side = Infinity
    let nearest: string | null = null
    for (const o of obstacles) {
      const g = sideGap(a, b, o, lim)
      if (g < side) {
        side = g
        nearest = o.name ?? 'obstacle'
      }
    }
    const ok = side >= lim.sideMm - 1e-6 // geometry is in mm; 1 nm tolerance for rounding
    legs.push({ leg: i, sideMm: side, nearest, ok })
    if (!ok) violations.push(`leg ${i}: side gap ${side.toFixed(1)} mm to ${nearest} < ${lim.sideMm} mm`)
  }
  for (let i = 0; i + 2 < pts.length; i++) {
    const a = pts[i]
    const at = pts[i + 1]
    const r = apronAhead(at, Math.atan2(at.y - a.y, at.x - a.x), obstacles, surface, lim)
    const ok = r.mm >= lim.apronMm - 1e-6
    bends.push({ bend: i, at, apronMm: r.mm, blocker: r.blocker, ok })
    if (!ok) violations.push(`bend ${i}: apron ${r.mm.toFixed(1)} mm to ${r.blocker} < ${lim.apronMm} mm`)
  }
  return { ok: violations.length === 0, bends, legs, violations }
}

/** R28 D136: the fragile-cone end. R27 F220: a walk that stops does so because the cube, turned up to ~13° off
 *  its leg by an estimate error, faces a neighbour closer than the HOP runway + stride; it then NUDGEs where it
 *  stands. Beside a neighbour that must not feel that (a playing turntable, a wet sheet, Use Cases 26-27) the
 *  platform ends the walk before any pose from which that can happen.
 *
 *  Returns the distance from `a` along the leg a→b at which the walk must end: the largest s such that, for
 *  every point up to s (stepped `stepMm`, offset ± `latMm` across the leg for position-estimate drift) and
 *  every heading within ± `weaveDeg` of the leg, the free distance to `fragile` over the cube's band is at
 *  least runway + stride. The full leg length if the neighbour never enters the cone; 0 if the start does. */
export function fragileEndMm(
  a: Pt,
  b: Pt,
  fragile: Box,
  strideMm: number,
  opts: { weaveDeg?: number; latMm?: number; runwayMm?: number; stepMm?: number; alongMm?: number } = {},
): number {
  const weave = ((opts.weaveDeg ?? 13.5) * Math.PI) / 180
  const lat = opts.latMm ?? 10
  const reach = (opts.runwayMm ?? 85) + strideMm
  const step = opts.stepMm ?? 1
  const along = opts.alongMm ?? 0 // R30 F242: a lasting error also carries the stop PAST the end; 0 = R28
  const L = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = (b.x - a.x) / L
  const uy = (b.y - a.y) / L
  const h0 = Math.atan2(uy, ux)
  const blocked = (s: number) => {
    for (const l of [-lat, 0, lat]) {
      const p = { x: a.x + s * ux - l * uy, y: a.y + s * uy + l * ux }
      for (let k = -20; k <= 20; k++) {
        if (apronAhead(p, h0 + (k / 20) * weave, [fragile], null).mm < reach) return true
      }
    }
    return false
  }
  for (let s = 0; s <= L + along; s += step) if (blocked(s)) return Math.max(0, Math.min(L, s - step - along))
  return L
}

/* ------------------------------------------------------------------------------------- self-test */

// The R23 Use Case 22 counter (cubiq_r23_test.c), in mm.
export const R23_COUNTER = {
  surface: { x0: 0, y0: 0, x1: 1200, y1: 450, name: 'counter edge' } as Box,
  till: { x0: 520, y0: 60, x1: 680, y1: 220, name: 'till' } as Box,
  reader: { x0: 720, y0: 345, x1: 790, y1: 405, name: 'card reader' } as Box,
  plan: { start: { x: 420, y: 330 }, wp: [{ x: 600, y: 330 }, { x: 900, y: 282.5 }] } as WalkPlan,
}

function selfTest(): number {
  let fails = 0
  const check = (ok: boolean, what: string) => {
    if (!ok) {
      fails++
      console.log('FAIL:', what)
    }
  }
  const K = R23_COUNTER
  const r = checkWalk(K.plan, [K.till, K.reader], K.surface)
  console.log(
    `R23 counter: apron ${r.bends[0].apronMm.toFixed(2)} mm (${r.bends[0].blocker}), ` +
      `leg 2 side ${r.legs[1].sideMm.toFixed(2)} mm (${r.legs[1].nearest}), ok=${r.ok}`,
  )
  check(Math.abs(r.bends[0].apronMm - 97.5) < 1e-9, 'R23 counter apron = 97.5 mm')
  check(Math.abs(r.legs[1].sideMm - 11.0817) < 1e-3, 'R23 counter leg 2 side gap = 11.08 mm (swept band)')
  check(!r.ok && r.violations.length === 2, 'R23 counter fails D123 (apron) and D126 (side)')

  // R23 part 3 apron rows: the reader moved along x. Stuck walks at < 185, none at ≥ 185.
  for (const a of [97.5, 110, 125, 140, 155, 170, 185, 200]) {
    const rd = { ...K.reader, x0: 600 + 22.5 + a, x1: 600 + 22.5 + a + 70 }
    const ap = apronAhead({ x: 600, y: 330 }, 0, [K.till, rd], K.surface).mm
    check(Math.abs(ap - a) < 1e-9, `apron row ${a}`)
    check(ap >= CUBIQ_WALK_LIMITS.apronMm === a >= 185, `apron row ${a} classified as R23 measured`)
  }

  // A D123/D126 counter: reader 185 mm ahead of the bend, 25 mm beside leg 2 (passes); 20 mm (fails D126).
  const L = Math.hypot(300, 47.5)
  const x0 = 600 + 22.5 + 185
  const at = (gap: number) => 330 + ((gap + 22.5) * L - (x0 - 600) * 47.5) / 300
  const rd = (gap: number) => ({ ...K.reader, x0, x1: x0 + 70, y0: at(gap), y1: at(gap) + 60 })
  const good = checkWalk(K.plan, [K.till, rd(25)], K.surface)
  const tight = checkWalk(K.plan, [K.till, rd(20)], K.surface)
  console.log(
    `D123/D126 counter: apron ${good.bends[0].apronMm.toFixed(2)} mm, leg 2 side ${good.legs[1].sideMm.toFixed(2)} mm, ok=${good.ok}; ` +
      `at 20 mm side: ok=${tight.ok}`,
  )
  check(good.ok, 'D123/D126 counter passes at 25 mm')
  check(!tight.ok && tight.violations.length === 1 && tight.bends[0].ok, 'side 20 mm fails D126 only')

  // R25: the fixed-aim profile (D130) accepts the counter at 21 mm and refuses 20 mm; the cone line
  // reproduces R24's 25.1 mm at a 13.5° swing and gives 19.3 mm at R25's fixed-aim p99.9 swing (10.34°).
  const fixed = checkWalk(K.plan, [K.till, rd(21)], K.surface, CUBIQ_WALK_LIMITS_FIXED_AIM)
  const fixed20 = checkWalk(K.plan, [K.till, rd(20)], K.surface, CUBIQ_WALK_LIMITS_FIXED_AIM)
  const r24at21 = checkWalk(K.plan, [K.till, rd(21)], K.surface)
  console.log(
    `fixed-aim profile (side ${CUBIQ_WALK_LIMITS_FIXED_AIM.sideMm} mm): 21 mm ok=${fixed.ok}, 20 mm ok=${fixed20.ok}; ` +
      `R24 profile at 21 mm ok=${r24at21.ok}; cone(85, 13.5°) = ${coneSideGapMm(85, 13.5).toFixed(1)} mm, ` +
      `cone(85, 10.34°) = ${coneSideGapMm(85, 10.34).toFixed(1)} mm`,
  )
  check(fixed.ok && !fixed20.ok && !r24at21.ok, 'D130 profile: 21 mm passes, 20 mm fails; R24 profile still refuses 21')
  check(Math.abs(coneSideGapMm(85, 13.5) - 25.09) < 0.01, 'cone line reproduces R24 (25.1 mm at 13.5°)')

  // R26: the per-stride table. Every allowed stride is covered by its profile's single number (so checkWalk
  // keeps one side gap per profile, D132); per hop refuses 10 and 15 mm strides (D133).
  const strides = Object.keys(CUBIQ_SIDE_GAP_BY_STRIDE_MM).map(Number)
  const covered = strides.every((L) => {
    const h = sideGapForStride(L, false)
    return sideGapForStride(L, true)! <= CUBIQ_WALK_LIMITS_FIXED_AIM.sideMm && (h === null || h <= CUBIQ_WALK_LIMITS.sideMm)
  })
  console.log(
    `R26 per-stride side gap (per hop / fixed aim): ` +
      strides.map((L) => `${L} mm ${sideGapForStride(L, false) ?? 'refuse'}/${sideGapForStride(L, true)}`).join(', '),
  )
  check(covered, 'D132: every measured stride is covered by its profile number (25 / 21)')
  check(sideGapForStride(10, false) === null && sideGapForStride(15, false) === null, 'D133: per hop refuses 10/15 mm strides')
  check(sideGapForStride(25, true) === null, 'unmeasured stride is refused')

  // R27: the side gap by ToF position σ. Unreported = the R25 profile (21); 2.5 mm measured → 17; above 5 → refuse.
  console.log(
    `R27 fixed-aim side by ToF σ: none ${fixedAimSideForTof()}, 2.0 ${fixedAimSideForTof(2)}, 2.5 ${fixedAimSideForTof(2.5)}, ` +
      `4.0 ${fixedAimSideForTof(4)}, 5.0 ${fixedAimSideForTof(5)}, 6.0 ${fixedAimSideForTof(6)}, 7.0 ${fixedAimSideForTof(7)}, ` +
      `7.5 ${fixedAimSideForTof(7.5)}`,
  )
  check(fixedAimSideForTof() === CUBIQ_WALK_LIMITS_FIXED_AIM.sideMm, 'D134: unreported ToF σ keeps the R25 profile (21)')
  check(fixedAimSideForTof(2.5) === 17 && fixedAimSideForTof(4) === 21 && fixedAimSideForTof(5) === 21, 'D134: measured rows')
  check(fixedAimSideForTof(6) === 25 && fixedAimSideForTof(7) === 25, 'D134 (R28): 5-7 mm measured → 25')
  check(fixedAimSideForTof(7.5) === null && fixedAimSideForTof(NaN) === null, 'D134: unmeasured ToF σ is refused')
  check(fixedAimSideForTof(3.5) === 21, 'R28: 3.5 mm is above the 17 mm row')
  check(fixedAimSideForTof(2.5)! <= CUBIQ_WALK_LIMITS_FIXED_AIM.sideMm, 'D134 never widens the R25 profile')

  // R29: random and lasting error are different inputs.
  const e29 = [[7, 0, 1], [7, 0, 4], [10, 0, 4], [6, 3.5, 4], [4.8, 4.9, 4], [6, 4.9, 4], [1, 7, 4]] as const
  console.log(`R29 side by random/lasting/fixes: ${e29.map(([r, l, n]) => `${r}/${l}/x${n} ${fixedAimSideForErrors(r, l, n) ?? 'refuse'}`).join(', ')}`)
  check(e29.map(([r, l, n]) => fixedAimSideForErrors(r, l, n)).join() === [25, 21, 21, 25, 29, null, null].join(), 'R29: measured pairs, refuse outside them')
  check(fixedAimSideForErrors(12, 3.5, 4) === null, 'R29: random error too large for its row is refused')
  check([NaN, -1].every((v) => fixedAimSideForErrors(v, 0) === null && fixedAimSideForErrors(1, v) === null), 'R29: bad input refused')
  // R30: the pad reference.
  const pad = (differMm: number, o = {}) => fixedAimSideWithPad({ randomMm: 4.9, lastingMm: 4.9, differMm, placeMm: 1.1, reachMm: 480, ...o })
  check([pad(0), pad(2.3), pad(2.4), pad(4.2), pad(4.3), pad(6.4), pad(6.5)].join() === [21, 21, 25, 25, 29, 29, null].join(), 'R30: side with pad')
  check([{ randomMm: 5 }, { lastingMm: 5 }, { placeMm: 1.2 }, { reachMm: 481 }, { randomMm: NaN }, { placeMm: -1 }].every((o) => pad(0, o) === null), 'R30: outside the measured inputs is refused')
  console.log(`R30 side with pad by differ 2.3/4.2/6.4/6.5: ${[2.3, 4.2, 6.4, 6.5].map((d) => pad(d) ?? 'refuse').join('/')}`)
  check(fixedAimSideForErrors(5, 0, 0) === null && fixedAimSideForErrors(5, 0, 17) === null, 'R29: fix count 1..16')

  // R28: the fragile-cone end (D136). On the D123/D126 counter (reader 185 mm past the bend, 21 mm beside leg 2) the
  // walk must end before the reader enters the ± 13.5° cone at runway + stride; longer strides end earlier; a
  // neighbour far from the leg leaves the whole leg; a start already inside the cone gives 0.
  const A = K.plan.wp[0]
  const B = K.plan.wp[1]
  const ends = [10, 15, 20, 30].map((s) => fragileEndMm(A, B, rd(21), s))
  const far = fragileEndMm(A, B, { x0: 700, y0: 420, x1: 760, y1: 440, name: 'far' }, 30)
  const inside = fragileEndMm(A, B, { x0: 640, y0: 315, x1: 700, y1: 345, name: 'ahead' }, 20)
  console.log(`R28 fragile end on leg 2 (side 21 mm, strides 10/15/20/30): ${ends.map((e) => e.toFixed(0)).join('/')} mm; far ${far.toFixed(1)}; ahead ${inside}`)
  check(ends.every((e, i) => i === 0 || e <= ends[i - 1]), 'D136: longer strides end no later')
  check(ends.every((e) => e > 0 && e < 120), 'D136: counter walk ends between the bend and the R27 stop region')
  check(Math.abs(far - Math.hypot(300, 47.5)) < 1e-9 && inside === 0, 'D136: far neighbour leaves the whole leg; start inside the cone gives 0')
  const endPt = (s: number) => ({ x: A.x + (s * 300) / Math.hypot(300, 47.5), y: A.y - (s * 47.5) / Math.hypot(300, 47.5) })
  const pull = [0, 15, 21].map((alongMm) => fragileEndMm(A, B, rd(21), 30, { alongMm }))
  check(Math.abs(pull[0] - pull[1] - 15) < 1e-9 && Math.abs(pull[0] - pull[2] - 21) < 1e-9, 'R30: a pull-back shortens the fragile end by itself')
  check(fragileEndMm(A, B, { x0: 700, y0: 420, x1: 760, y1: 440 }, 30, { alongMm: 21 }) === Math.hypot(300, 47.5), 'R30: a far neighbour still leaves the whole leg')
  const e30 = endPt(ends[3])
  check(apronAhead(e30, Math.atan2(-47.5, 300) + (13.5 * Math.PI) / 180, [rd(21)], null).mm >= 115 - 1e-9, 'D136: at the end the cone is clear')

  // Independent check of apronAhead: brute ray-march over 21 lateral lanes in 0.05 mm steps (the harness
  // free_ahead() samples 5 lanes in 1 mm steps), random boxes and headings. Seeded.
  let seed = 0x2400cafe
  const rnd = () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
  let worst = 0
  for (let k = 0; k < 2000; k++) {
    const at = { x: 200 + 400 * rnd(), y: 100 + 250 * rnd() }
    const hd = (rnd() * 2 - 1) * Math.PI
    const obs: Box[] = []
    for (let j = 0; j < 3; j++) {
      const x = 1200 * rnd()
      const y = 450 * rnd()
      obs.push({ x0: x, y0: y, x1: x + 10 + 120 * rnd(), y1: y + 10 + 120 * rnd() })
    }
    if (obs.some((o) => boxPt(o, at) < 33)) continue // cube body already overlaps: not a valid state
    const fast = apronAhead(at, hd, obs, K.surface).mm
    const c = Math.cos(hd)
    const s = Math.sin(hd)
    let brute = CUBIQ_WALK_LIMITS.lookMm
    search: for (let d = 0; d <= CUBIQ_WALK_LIMITS.lookMm; d += 0.05) {
      for (let z = -10; z <= 10; z++) {
        const lat = (z * 22.5) / 10
        const px = at.x + (22.5 + d) * c - lat * s
        const py = at.y + (22.5 + d) * s + lat * c
        const out = px < 0 || px > 1200 || py < 0 || py > 450
        if (out || obs.some((o) => px >= o.x0 && px <= o.x1 && py >= o.y0 && py <= o.y1)) {
          brute = d
          break search
        }
      }
    }
    // a lane spacing of 2.25 mm can miss a corner by up to ~2.25·|tan| … bound it generously but honestly
    worst = Math.max(worst, Math.abs(fast - brute))
    check(fast <= brute + 0.06, `apronAhead never more optimistic than the ray-march (case ${k})`)
  }
  console.log(`apronAhead vs ray-march: worst |diff| ${worst.toFixed(2)} mm (fast is never larger)`)
  check(worst < 3, 'apronAhead within 3 mm of a 21-lane ray-march')

  console.log(fails ? `walk-apron self-test: FAIL (${fails})` : 'walk-apron self-test: PASS')
  return fails ? 1 : 0
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(selfTest())
