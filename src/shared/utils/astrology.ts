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
  // Day count is taken from the date's LOCAL calendar fields (normalized to
  // UTC midnight on both sides) rather than raw timestamps. The previous
  // timestamp diff against `new Date('2000-01-01')` (UTC midnight) rolled
  // the reading over at UTC midnight instead of local midnight — e.g. a user
  // in America/Los_Angeles saw tomorrow's rokuyo from 4 PM onward, and the
  // client widget disagreed with the server-side Logs snapshot.
  const knownDay = Date.UTC(2000, 0, 1)
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((localDay - knownDay) / 86400000)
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

// ---------------------------------------------------------------------------
// Unified ambient reading + personal resonance (2026-12-20 session)
// ---------------------------------------------------------------------------

/** Rokuyo guidance — short ambient hint shown beside the day's rokuyo. */
export const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Shared plans favored',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Rest, avoid starts',
  Taian: 'Auspicious all day',
  Shakku: 'Midday only, caution',
}

export type AstrologyReading = {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  moonPhase: string
  moonIllumination: number
  auspicious: boolean
  /** Minutes until the hourly zodiac animal changes (2-hour blocks at odd hours). */
  minutesToNextHour: number
  nextHourlyZodiac: string
}

/**
 * Single source of truth for the ambient reading. Used by the System
 * dashboard widget and by the server-side Logs context snapshot so both
 * always agree on field names and math.
 */
export function getAstrologyReading(date: Date): AstrologyReading {
  const moon = getMoonPhase(date)
  const rokuyo = getRokuyo(date)
  const hourlyZodiac = getHourlyZodiac(date)
  // Zodiac hours change at odd hours (1, 3, 5 … 23).
  const h = date.getHours()
  const hoursToBoundary = h % 2 === 1 ? 2 : 1
  const boundary = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h + hoursToBoundary, 0, 0, 0)
  const minutesToNextHour = Math.max(1, Math.ceil((boundary.getTime() - date.getTime()) / 60000))
  return {
    westernZodiac: getWesternZodiac(date),
    hourlyZodiac,
    rokuyo,
    rokuyoGuidance: ROKUYO_GUIDANCE[rokuyo] || '',
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    auspicious: rokuyo === 'Taian',
    minutesToNextHour,
    nextHourlyZodiac: getHourlyZodiac(boundary),
  }
}

/** Minimal log shape needed for resonance — avoids importing client types. */
export type AstroResonanceLog = {
  event: string
  createdAt: Date | string
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export type AstroResonance = {
  /** Number of user-authored log entries that contributed. */
  sampleSize: number
  topMoonPhase: string | null
  topRokuyo: string | null
  topHourlyZodiac: string | null
  /** Most frequent emotional_checkin state logged under each moon phase. */
  moodByMoonPhase: Record<string, string>
}

/** Log events authored by the user (not system/settings noise). */
export const ASTRO_RESONANCE_EVENTS = ['note', 'answer', 'emotional_checkin'] as const

export const ASTRO_RESONANCE_MIN_SAMPLE = 7

function topKey(counts: Record<string, number>): string | null {
  let best: string | null = null
  let bestN = 0
  for (const [k, n] of Object.entries(counts)) {
    if (n > bestN) { best = k; bestN = n }
  }
  return best
}

/**
 * Personal resonance: which ambient conditions the user actually writes
 * under. Prefers the astro snapshot stored on each log's context (server,
 * user-timeZone accurate, since 2026-07-27); for older entries without one
 * it re-derives the reading from createdAt in the viewer's local time, so
 * the full Logs history counts — the math is deterministic.
 */
export function summarizeAstroResonance(logs: AstroResonanceLog[]): AstroResonance {
  const moon: Record<string, number> = {}
  const rok: Record<string, number> = {}
  const hour: Record<string, number> = {}
  const moods: Record<string, Record<string, number>> = {}
  let sampleSize = 0
  const events = ASTRO_RESONANCE_EVENTS as readonly string[]

  for (const log of logs) {
    if (!events.includes(log.event)) continue
    const ctx = log.context || {}
    let moonPhase: string | undefined = ctx.astroMoonPhase || undefined
    let rokuyo: string | undefined = ctx.astroRokuyo || undefined
    let hourly: string | undefined = ctx.astroHourlyZodiac || undefined
    if (!moonPhase || !rokuyo || !hourly) {
      const d = new Date(log.createdAt)
      if (isNaN(d.getTime())) continue
      moonPhase = moonPhase || getMoonPhase(d).phase
      rokuyo = rokuyo || getRokuyo(d)
      hourly = hourly || getHourlyZodiac(d)
    }
    sampleSize++
    moon[moonPhase] = (moon[moonPhase] || 0) + 1
    rok[rokuyo] = (rok[rokuyo] || 0) + 1
    hour[hourly] = (hour[hourly] || 0) + 1
    const state = log.event === 'emotional_checkin' ? log.metadata?.emotionalState : undefined
    if (typeof state === 'string' && state) {
      moods[moonPhase] = moods[moonPhase] || {}
      moods[moonPhase][state] = (moods[moonPhase][state] || 0) + 1
    }
  }

  const moodByMoonPhase: Record<string, string> = {}
  for (const [phase, counts] of Object.entries(moods)) {
    const t = topKey(counts)
    if (t) moodByMoonPhase[phase] = t
  }

  return {
    sampleSize,
    topMoonPhase: topKey(moon),
    topRokuyo: topKey(rok),
    topHourlyZodiac: topKey(hour),
    moodByMoonPhase,
  }
}

/** True when today's reading matches at least one of the user's resonant conditions. */
export function isInResonance(reading: AstrologyReading, resonance: AstroResonance): boolean {
  if (resonance.sampleSize < ASTRO_RESONANCE_MIN_SAMPLE) return false
  return reading.moonPhase === resonance.topMoonPhase || reading.rokuyo === resonance.topRokuyo
}
