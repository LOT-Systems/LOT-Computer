/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Astrology store — widget synchronization surface (v2, 2026-12-09).
 *
 * The dashboard Astrology block publishes its current ambient reading (and
 * the user's personal log resonance) here, so any other widget can subscribe
 * with `useStore($astrology)` instead of recomputing the lunar math or
 * waiting for the once-a-day QIE signal. Ambient only — no natal data.
 */

import { atom } from 'nanostores'
import type { AmbientReading, AstroResonance } from '#shared/utils/astrology'

export interface AstrologyState {
  reading: AmbientReading | null
  resonance: AstroResonance | null
  /** True when today's rokuyo matches the day the user writes on most. */
  isResonanceDay: boolean
  updatedAt: number
}

export const $astrology = atom<AstrologyState>({
  reading: null,
  resonance: null,
  isResonanceDay: false,
  updatedAt: 0,
})

export function publishAstrology(reading: AmbientReading, resonance: AstroResonance | null) {
  $astrology.set({
    reading,
    resonance,
    isResonanceDay: !!resonance && resonance.rokuyo === reading.rokuyo,
    updatedAt: Date.now(),
  })
}
