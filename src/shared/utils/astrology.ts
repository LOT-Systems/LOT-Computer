/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Astrology utility functions for Japanese zodiac, moon phase, and Western zodiac
 */

// Japanese zodiac animals (12-year cycle starting from 1900 = Rat)
const JAPANESE_ZODIAC = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'
] as const

// Rokuyo (六曜) - Six-day cycle used in Japanese calendars
const ROKUYO = [
  'Sensho',      // 先勝 - Morning is better
  'Tomobiki',    // 友引 - Good day (avoid funerals)
  'Senpu',       // 先負 - Afternoon is better
  'Butsumetsu',  // 仏滅 - Inauspicious day
  'Taian',       // 大安 - Very auspicious day
  'Shakku',      // 赤口 - Caution needed
] as const

// Western zodiac signs with date ranges
const WESTERN_ZODIAC = [
  { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
  { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
  { sign: 'Pisces', start: [2, 19], end: [3, 20] },
  { sign: 'Aries', start: [3, 21], end: [4, 19] },
  { sign: 'Taurus', start: [4, 20], end: [5, 20] },
  { sign: 'Gemini', start: [5, 21], end: [6, 20] },
  { sign: 'Cancer', start: [6, 21], end: [7, 22] },
  { sign: 'Leo', start: [7, 23], end: [8, 22] },
  { sign: 'Virgo', start: [8, 23], end: [9, 22] },
  { sign: 'Libra', start: [9, 23], end: [10, 22] },
  { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
  { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
] as const

/**
 * Get Japanese zodiac animal for a given year
 */
export function getJapaneseZodiac(year: number): string {
  // 1900 is year of the Rat (index 0)
  const index = (year - 1900) % 12
  return JAPANESE_ZODIAC[index]
}

/**
 * Get hourly Japanese zodiac animal based on time of day
 * Each animal governs a 2-hour period
 */
export function getHourlyZodiac(date: Date): string {
  const hour = date.getHours()

  // Map hours to zodiac animals (2-hour periods)
  if (hour >= 23 || hour < 1) return 'Rat'      // 11 PM - 1 AM
  if (hour >= 1 && hour < 3) return 'Ox'        // 1 AM - 3 AM
  if (hour >= 3 && hour < 5) return 'Tiger'     // 3 AM - 5 AM
  if (hour >= 5 && hour < 7) return 'Rabbit'    // 5 AM - 7 AM
  if (hour >= 7 && hour < 9) return 'Dragon'    // 7 AM - 9 AM
  if (hour >= 9 && hour < 11) return 'Snake'    // 9 AM - 11 AM
  if (hour >= 11 && hour < 13) return 'Horse'   // 11 AM - 1 PM
  if (hour >= 13 && hour < 15) return 'Goat'    // 1 PM - 3 PM
  if (hour >= 15 && hour < 17) return 'Monkey'  // 3 PM - 5 PM
  if (hour >= 17 && hour < 19) return 'Rooster' // 5 PM - 7 PM
  if (hour >= 19 && hour < 21) return 'Dog'     // 7 PM - 9 PM
  if (hour >= 21 && hour < 23) return 'Pig'     // 9 PM - 11 PM

  return 'Rat'
}

/**
 * Get Rokuyo (六曜) - Japanese six-day cycle for determining auspicious days
 * Simplified calculation based on Gregorian calendar
 */
export function getRokuyo(date: Date): string {
  // Known starting point: January 1, 2000 was Sensho (index 0).
  // Compare calendar days (built from the date's own local Y/M/D fields),
  // not raw timestamps against UTC midnight — the old timestamp diff made the
  // cycle flip at UTC midnight instead of local midnight (e.g. 7 PM in New
  // York, 9 AM in Tokyo). (2026-12-02 audit, Astrology v2)
  const DAY_MS = 1000 * 60 * 60 * 24
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS
  const knownDay = Date.UTC(2000, 0, 1) / DAY_MS
  const daysDiff = Math.round(localDay - knownDay)

  // Calculate Rokuyo index (6-day cycle); double-mod guards pre-2000 dates
  const rokuyoIndex = ((daysDiff % 6) + 6) % 6

  return ROKUYO[rokuyoIndex]
}

/**
 * Get Western zodiac sign for a given date
 */
export function getWesternZodiac(date: Date): string {
  const month = date.getMonth() + 1 // 1-12
  const day = date.getDate()

  for (const zodiac of WESTERN_ZODIAC) {
    const [startMonth, startDay] = zodiac.start
    const [endMonth, endDay] = zodiac.end

    // Handle zodiac signs that span across year boundary (Capricorn)
    if (startMonth > endMonth) {
      if (month === startMonth && day >= startDay) return zodiac.sign
      if (month === endMonth && day <= endDay) return zodiac.sign
    } else {
      // Normal case
      if (month === startMonth && day >= startDay) return zodiac.sign
      if (month === endMonth && day <= endDay) return zodiac.sign
      if (month > startMonth && month < endMonth) return zodiac.sign
    }
  }

  return 'Unknown'
}

/**
 * Calculate moon phase for a given date
 * Returns phase name and illumination percentage
 */
export function getMoonPhase(date: Date): { phase: string; illumination: number } {
  // Known new moon: January 6, 2000, 18:14 UTC
  const knownNewMoon = new Date('2000-01-06T18:14:00Z').getTime()
  const secondsInDay = 86400000
  const lunarCycle = 29.53058770576 // days in lunar cycle

  // Calculate days since known new moon
  const daysSinceNewMoon = (date.getTime() - knownNewMoon) / secondsInDay
  const phase = daysSinceNewMoon % lunarCycle

  // Calculate illumination (0-100%)
  const illumination = Math.round(50 * (1 - Math.cos((phase / lunarCycle) * 2 * Math.PI)))

  // Determine phase name
  let phaseName: string
  if (phase < 1.84566) {
    phaseName = 'New Moon'
  } else if (phase < 7.38264) {
    phaseName = 'Waxing Crescent'
  } else if (phase < 8.84566) {
    phaseName = 'First Quarter'
  } else if (phase < 14.76529) {
    phaseName = 'Waxing Gibbous'
  } else if (phase < 16.22892) {
    phaseName = 'Full Moon'
  } else if (phase < 22.14855) {
    phaseName = 'Waning Gibbous'
  } else if (phase < 23.61224) {
    phaseName = 'Last Quarter'
  } else if (phase < 29.53059) {
    phaseName = 'Waning Crescent'
  } else {
    phaseName = 'New Moon'
  }

  return { phase: phaseName, illumination }
}

/**
 * Get moon emoji based on phase
 */
export function getMoonEmoji(phaseName: string): string {
  const emojiMap: Record<string, string> = {
    'New Moon': '🌑',
    'Waxing Crescent': '🌒',
    'First Quarter': '🌓',
    'Waxing Gibbous': '🌔',
    'Full Moon': '🌕',
    'Waning Gibbous': '🌖',
    'Last Quarter': '🌗',
    'Waning Crescent': '🌘',
  }
  return emojiMap[phaseName] || '🌑'
}

/**
 * Full ambient reading for a moment — the single shape shared by the System
 * dashboard block, the QIE 'astrology' signal, and Logs context snapshots.
 * Ambient conditions only, never a natal chart.
 */
export type AstrologyReading = {
  hourlyZodiac: string
  westernZodiac: string
  moonPhase: string
  moonIllumination: number
  rokuyo: string
}

export function getAstrologyReading(date: Date): AstrologyReading {
  const moon = getMoonPhase(date)
  return {
    hourlyZodiac: getHourlyZodiac(date),
    westernZodiac: getWesternZodiac(date),
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    rokuyo: getRokuyo(date),
  }
}

/** Short rokuyo meaning — surfaced as a dashboard hint. */
export const ROKUYO_HINTS: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Shared ventures',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Rest, go gently',
  Taian: 'Auspicious',
  Shakku: 'Midday only',
}

/** Log events authored by the user — what "resonance" counts. */
export const ASTRO_RESONANCE_EVENTS = ['note', 'answer', 'emotional_checkin', 'intention'] as const

type ResonanceLog = {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: Record<string, any> | null
}

export type AstroResonance = {
  /** User-authored entries considered */
  total: number
  /** Entries written on a day with today's rokuyo */
  rokuyoMatches: number
  /** Entries written under today's moon phase */
  phaseMatches: number
  /** Moon phase the user has written under most (null if < 3 entries) */
  dominantPhase: string | null
  /** Rokuyo day the user has written on most (null if < 3 entries) */
  dominantRokuyo: string | null
}

/**
 * Personalization without a natal chart: read the user's own Logs history
 * back through the same ambient lens. Prefers the server-side context
 * snapshot (timeZone-correct, written by getLogContext since Astrology v1)
 * and falls back to deriving the reading from createdAt for older entries.
 */
export function getAstroResonance(
  logs: ResonanceLog[],
  today: Pick<AstrologyReading, 'rokuyo' | 'moonPhase'>
): AstroResonance {
  const phaseCounts: Record<string, number> = {}
  const rokuyoCounts: Record<string, number> = {}
  let total = 0

  for (const log of logs) {
    if (!(ASTRO_RESONANCE_EVENTS as readonly string[]).includes(log.event)) continue
    // Skip empty note drafts (the primary editor row is always present)
    if (log.event === 'note' && !(log.text || '').trim()) continue
    const created = new Date(log.createdAt)
    if (isNaN(created.getTime())) continue

    const phase: string = log.context?.astroMoonPhase || getMoonPhase(created).phase
    const rokuyo: string = log.context?.astroRokuyo || getRokuyo(created)
    phaseCounts[phase] = (phaseCounts[phase] || 0) + 1
    rokuyoCounts[rokuyo] = (rokuyoCounts[rokuyo] || 0) + 1
    total++
  }

  const top = (counts: Record<string, number>): string | null => {
    if (total < 3) return null
    let best: string | null = null
    let bestN = 0
    for (const [k, n] of Object.entries(counts)) {
      if (n > bestN) { best = k; bestN = n }
    }
    return best
  }

  return {
    total,
    rokuyoMatches: rokuyoCounts[today.rokuyo] || 0,
    phaseMatches: phaseCounts[today.moonPhase] || 0,
    dominantPhase: top(phaseCounts),
    dominantRokuyo: top(rokuyoCounts),
  }
}
