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
  // Count whole *calendar* days from the date's own local Y/M/D fields
  // (2026-12-11 audit): the previous ms-diff against `new Date('2000-01-01')`
  // (UTC midnight) flipped the rokuyo at UTC midnight instead of local
  // midnight, so east-of-UTC users saw yesterday's rokuyo every morning and
  // the client dashboard could disagree with the server Logs snapshot.
  const dayIndex = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  const knownIndex = Date.UTC(2000, 0, 1) / 86400000
  const daysDiff = Math.round(dayIndex - knownIndex)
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

// ─── Ambient reading — single source of truth (v2, 2026-12-11) ──────────────

/**
 * Return a Date whose *local* wall-clock fields (getHours/getDate/...) equal
 * the wall clock of `timeZone` at instant `date`. Isomorphic (Intl only — no
 * dayjs-tz plugin needed on the client). Falls back to `date` unchanged when
 * timeZone is missing or invalid.
 */
export function getZonedWallClock(date: Date, timeZone?: string | null): Date {
  if (!timeZone) return date
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(date)
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value)
    const hour = get('hour') % 24
    return new Date(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'))
  } catch {
    return date
  }
}

export type AmbientReading = {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  moonPhase: string
  moonIllumination: number
  /** Taian (大安) — the most auspicious rokuyo day */
  auspicious: boolean
  /** Butsumetsu (仏滅) — the least auspicious rokuyo day */
  inauspicious: boolean
  /** The timeZone the calendar fields were read in (null = runtime-local) */
  timeZone: string | null
}

/**
 * The ambient astrology reading (zodiac hour, Western sign, rokuyo, moon) —
 * ambient conditions, not a natal chart. Calendar/hour fields are read in the
 * user's saved timeZone; the moon is computed from the absolute instant
 * (it is the same moon everywhere). Used by BOTH the System dashboard and
 * the server Logs snapshot so the two can never disagree.
 */
export function getAmbientReading(now: Date, timeZone?: string | null): AmbientReading {
  const wall = getZonedWallClock(now, timeZone)
  const moon = getMoonPhase(now)
  const rokuyo = getRokuyo(wall)
  return {
    hourlyZodiac: getHourlyZodiac(wall),
    westernZodiac: getWesternZodiac(wall),
    rokuyo,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    auspicious: rokuyo === 'Taian',
    inauspicious: rokuyo === 'Butsumetsu',
    timeZone: timeZone || null,
  }
}

/** Minimum astro-stamped log entries before a resonance is reported */
export const ASTRO_RESONANCE_MIN_ENTRIES = 5

export type AstroResonance = {
  /** Number of log entries carrying an astro snapshot */
  total: number
  rokuyo: { value: string; count: number } | null
  moonPhase: { value: string; count: number } | null
  hourlyZodiac: { value: string; count: number } | null
}

type AstroStampedContext = {
  astroRokuyo?: string | null
  astroMoonPhase?: string | null
  astroHourlyZodiac?: string | null
} | null | undefined

function topOf(counts: Map<string, number>): { value: string; count: number } | null {
  let best: { value: string; count: number } | null = null
  for (const [value, count] of counts) {
    if (!best || count > best.count) best = { value, count }
  }
  return best
}

/**
 * Personal resonance — derived from the user's own Logs (each entry carries
 * the ambient reading it was written under, see server getLogContext). Finds
 * the rokuyo / moon phase / zodiac hour the user journals under most.
 * Personalization without birth data. Returns null below the threshold.
 */
export function getAstroResonance(
  logs: Array<{ context?: AstroStampedContext }>
): AstroResonance | null {
  const rokuyo = new Map<string, number>()
  const moon = new Map<string, number>()
  const hour = new Map<string, number>()
  let total = 0
  for (const log of logs) {
    const ctx = log?.context
    if (!ctx || !ctx.astroRokuyo) continue
    total++
    rokuyo.set(ctx.astroRokuyo, (rokuyo.get(ctx.astroRokuyo) || 0) + 1)
    if (ctx.astroMoonPhase) moon.set(ctx.astroMoonPhase, (moon.get(ctx.astroMoonPhase) || 0) + 1)
    if (ctx.astroHourlyZodiac) hour.set(ctx.astroHourlyZodiac, (hour.get(ctx.astroHourlyZodiac) || 0) + 1)
  }
  if (total < ASTRO_RESONANCE_MIN_ENTRIES) return null
  return { total, rokuyo: topOf(rokuyo), moonPhase: topOf(moon), hourlyZodiac: topOf(hour) }
}
