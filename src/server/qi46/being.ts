/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 · Layer 1 + Layer 4 — Being extraction.
 *
 * Turns a person's emotional check-ins and notes into a BeingVector.
 * Pure: no DB, no network, no model call. Deterministic and explainable,
 * so every number can be traced back to something the person said.
 */

import type { ArcPosition, BeingSignal, BeingVector, BodyState } from './types.js'

/** Circumplex coordinates (valence, arousal) for every LOT® EmotionalState. */
export const STATE_MAP: Record<string, [number, number]> = {
  energized: [0.7, 0.8],
  excited: [0.8, 0.9],
  hopeful: [0.6, 0.3],
  grateful: [0.8, 0.1],
  fulfilled: [0.9, 0.2],
  content: [0.7, -0.3],
  calm: [0.6, -0.6],
  peaceful: [0.8, -0.7],
  tired: [-0.3, -0.7],
  exhausted: [-0.7, -0.8],
  uncertain: [-0.3, 0.2],
  restless: [-0.4, 0.6],
  anxious: [-0.7, 0.8],
  overwhelmed: [-0.8, 0.9],
}

const STOP = new Set(
  'the a an and or but i im i\'m me my to of in on at for is it was be been feel feeling felt today just so very really this that with have had not no'.split(
    ' '
  )
)

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

export function arcFromDays(days: number): { arc: ArcPosition; body: BodyState } {
  if (days < 90) return { arc: '0-3mo', body: 'calibration' }
  if (days < 180) return { arc: '3-6mo', body: 'pattern' }
  if (days < 365) return { arc: '6-12mo', body: 'coherence' }
  return { arc: '12mo+', body: 'hardware' }
}

export function extractBeing(signals: BeingSignal[], memberSince?: Date, now = new Date()): BeingVector {
  const sorted = [...signals].sort((a, b) => a.at.getTime() - b.at.getTime())
  const since = memberSince ?? sorted[0]?.at ?? now
  const daysObserved = Math.max(0, Math.floor((now.getTime() - since.getTime()) / 86_400_000))
  const { arc, body } = arcFromDays(daysObserved)

  const scored = sorted
    .map((s) => {
      const coords = STATE_MAP[s.state?.toLowerCase?.() ?? '']
      if (!coords) return null
      const w = clamp((s.intensity ?? 5) / 5, 0.2, 2)
      // recency weight: half-life 14 days
      const age = (now.getTime() - s.at.getTime()) / 86_400_000
      const r = Math.pow(0.5, age / 14)
      return { v: coords[0], a: coords[1], w: w * r, state: s.state.toLowerCase(), at: s.at }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)

  const W = scored.reduce((s, x) => s + x.w, 0)
  const valence = W ? scored.reduce((s, x) => s + x.v * x.w, 0) / W : 0
  const arousal = W ? scored.reduce((s, x) => s + x.a * x.w, 0) / W : 0

  // coherence = 1 - normalised spread of valence
  const variance = W ? scored.reduce((s, x) => s + x.w * (x.v - valence) ** 2, 0) / W : 0
  const coherence = scored.length < 2 ? 0 : clamp(1 - Math.sqrt(variance), 0, 1)

  const counts = new Map<string, number>()
  for (const x of scored) counts.set(x.state, (counts.get(x.state) ?? 0) + 1)
  const dominantStates = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k)

  let recentTrend: BeingVector['recentTrend'] = 'unknown'
  if (scored.length >= 4) {
    const half = Math.floor(scored.length / 2)
    const avg = (xs: typeof scored) => xs.reduce((s, x) => s + x.v, 0) / xs.length
    const d = avg(scored.slice(half)) - avg(scored.slice(0, half))
    recentTrend = d > 0.15 ? 'rising' : d < -0.15 ? 'falling' : 'steady'
  }

  const words = new Map<string, number>()
  for (const s of sorted) {
    for (const w of (s.note ?? '').toLowerCase().match(/[a-z']{4,}/g) ?? []) {
      if (!STOP.has(w)) words.set(w, (words.get(w) ?? 0) + 1)
    }
  }
  const lexicon = [...words.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k)

  return {
    signals: scored.length,
    valence: +valence.toFixed(3),
    arousal: +arousal.toFixed(3),
    coherence: +coherence.toFixed(3),
    dominantStates,
    recentTrend,
    lexicon,
    arcPosition: arc,
    bodyState: body,
    daysObserved,
  }
}

/** Calibration Vector text, prepended to every inference call (spec Layer 1). */
export function renderCalibrationVector(b: BeingVector): string {
  return [
    '[LOT® CALIBRATION VECTOR]',
    `arc=${b.arcPosition} body=${b.bodyState} days=${b.daysObserved} signals=${b.signals}`,
    `valence=${b.valence} arousal=${b.arousal} coherence=${b.coherence} trend=${b.recentTrend}`,
    `states=${b.dominantStates.join(',') || 'none'}`,
    `their-words=${b.lexicon.join(',') || 'none'}`,
  ].join('\n')
}
