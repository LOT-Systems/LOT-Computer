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
  // Count whole *local calendar* days (the date's own y/m/d fields, which on
  // the server are the user's wall-clock fields — see toWallClockDate in
  // server/utils/logs.ts) rather than raw UTC milliseconds, so the reading
  // flips at the user's local midnight instead of at UTC midnight.
  const knownDay = Date.UTC(2000, 0, 1)
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((localDay - knownDay) / 86400000)

  // Positive modulo so pre-2000 dates never produce a negative index
  const rokuyoIndex = (((daysDiff) % 6) + 6) % 6

  return ROKUYO[rokuyoIndex]
}

// Short, plain-language guidance for each rokuyo day — the traditional
// reading of the six-day cycle, phrased as an ambient condition.
const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Good for shared plans',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Rest, keep it simple',
  Taian: 'Auspicious all day',
  Shakku: 'Midday only, take care',
}

/**
 * Plain-language guidance for a rokuyo day name.
 */
export function getRokuyoGuidance(rokuyo: string): string {
  return ROKUYO_GUIDANCE[rokuyo] || ''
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
// Ambient reading + personal resonance (2026-12-06)
// ---------------------------------------------------------------------------

export type AmbientAstrology = {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  moonPhase: string
  moonIllumination: number
  auspicious: boolean
}

/**
 * One ambient astrology reading for a moment in time — the single source
 * both the dashboard (client) and log context snapshots (server) use, so
 * the widget and Logs entries always agree.
 */
export function getAmbientAstrology(date: Date): AmbientAstrology {
  const moon = getMoonPhase(date)
  const rokuyo = getRokuyo(date)
  return {
    hourlyZodiac: getHourlyZodiac(date),
    westernZodiac: getWesternZodiac(date),
    rokuyo,
    rokuyoGuidance: getRokuyoGuidance(rokuyo),
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    auspicious: rokuyo === 'Taian',
  }
}

// Check-in states counted as "lighter" when reading mood against the cycle
const POSITIVE_STATES = new Set([
  'energized', 'calm', 'hopeful', 'fulfilled', 'grateful',
  'content', 'peaceful', 'excited',
])

/** Minimum astro-tagged log entries before a personal rhythm is shown */
export const ASTROLOGY_RESONANCE_MIN_LOGS = 7
/** Minimum check-ins under one rokuyo before its mood ratio counts */
const MOOD_MIN_PER_BUCKET = 3

type AstroLogLike = {
  event?: string
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export type AstrologyResonance = {
  /** Log entries carrying an ambient astro snapshot */
  sampleSize: number
  /** Rokuyo day the user writes the most logs on */
  activeRokuyo: string | null
  /** Moon phase the user writes the most logs under */
  activeMoonPhase: string | null
  /** Rokuyo day with the highest share of positive check-ins (if enough data) */
  brightRokuyo: string | null
  /** Positive check-in share on brightRokuyo, 0–100 */
  brightRatio: number | null
  /** Whether the user has enough history for a personal reading */
  ready: boolean
}

function topKey(counts: Map<string, number>): string | null {
  let best: string | null = null
  let bestCount = 0
  counts.forEach((count, key) => {
    if (count > bestCount) {
      best = key
      bestCount = count
    }
  })
  return best
}

/**
 * Personal resonance from Logs entries: reads the ambient snapshot each log
 * was written under (context.astroRokuyo / astroMoonPhase, captured server
 * side since 2026-07-27) and finds the user's own rhythm — which rokuyo and
 * moon phase they are most active in, and which rokuyo their check-ins are
 * lightest on. Derived purely from the user's own entries; no birth data.
 */
export function computeAstrologyResonance(logs: AstroLogLike[]): AstrologyResonance {
  const rokuyoCounts = new Map<string, number>()
  const moonCounts = new Map<string, number>()
  const moodTotals = new Map<string, number>()
  const moodPositive = new Map<string, number>()
  let sampleSize = 0

  for (const log of logs) {
    const rokuyo = log.context?.astroRokuyo
    if (!rokuyo || typeof rokuyo !== 'string') continue
    sampleSize++
    rokuyoCounts.set(rokuyo, (rokuyoCounts.get(rokuyo) || 0) + 1)

    const moon = log.context?.astroMoonPhase
    if (moon && typeof moon === 'string') {
      moonCounts.set(moon, (moonCounts.get(moon) || 0) + 1)
    }

    if (log.event === 'emotional_checkin') {
      const state = log.metadata?.emotionalState
      if (state && typeof state === 'string') {
        moodTotals.set(rokuyo, (moodTotals.get(rokuyo) || 0) + 1)
        if (POSITIVE_STATES.has(state)) {
          moodPositive.set(rokuyo, (moodPositive.get(rokuyo) || 0) + 1)
        }
      }
    }
  }

  let brightRokuyo: string | null = null
  let brightRatio: number | null = null
  moodTotals.forEach((total, rokuyo) => {
    if (total < MOOD_MIN_PER_BUCKET) return
    const ratio = Math.round(((moodPositive.get(rokuyo) || 0) / total) * 100)
    if (brightRatio === null || ratio > brightRatio) {
      brightRatio = ratio
      brightRokuyo = rokuyo
    }
  })

  return {
    sampleSize,
    activeRokuyo: topKey(rokuyoCounts),
    activeMoonPhase: topKey(moonCounts),
    brightRokuyo,
    brightRatio,
    ready: sampleSize >= ASTROLOGY_RESONANCE_MIN_LOGS,
  }
}
