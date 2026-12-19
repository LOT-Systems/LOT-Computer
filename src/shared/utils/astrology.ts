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
  // Count whole *calendar* days from the date's own wall-clock Y/M/D rather
  // than diffing absolute timestamps — the old getTime() diff against a
  // UTC-parsed anchor flipped the rokuyo at UTC midnight, i.e. mid-afternoon
  // or evening for users west of Greenwich (2026-12-19 fix).
  const knownRokuyoIndex = 0
  const anchorUtc = Date.UTC(2000, 0, 1)
  const dayUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((dayUtc - anchorUtc) / 86400000)

  // Calculate Rokuyo index (6-day cycle), safe for pre-2000 dates
  const rokuyoIndex = (((knownRokuyoIndex + daysDiff) % 6) + 6) % 6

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
 * Wall-clock Date for a given IANA timeZone.
 *
 * Returns a plain Date whose local getFullYear()/getMonth()/getDate()/
 * getHours() readers report the wall-clock time *in that timeZone*, so the
 * calendar/hour-based readers above (zodiac hour, Western sign, rokuyo)
 * personalize to the user's saved timeZone on any runtime — browser on a
 * travelling laptop, or the server process. Uses Intl only (no dayjs tz
 * plugin needed on the client). Falls back to `now` for a missing or
 * invalid timeZone.
 *
 * NOTE: do NOT feed the result to getMoonPhase — moon phase is an absolute
 * instant, not a wall-clock reading; pass the real `now` instead.
 */
export function getWallClockDate(timeZone?: string | null, now: Date = new Date()): Date {
  if (!timeZone) return now
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(now)
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value)
    const hour = get('hour') % 24
    const d = new Date(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'))
    return isNaN(d.getTime()) ? now : d
  } catch {
    return now
  }
}

export type AstrologyReading = {
  hourlyZodiac: string
  westernZodiac: string
  moonPhase: string
  moonIllumination: number
  rokuyo: string
  auspicious: boolean
  timeZone: string | null
}

/**
 * Single source of truth for the ambient reading (zodiac hour, Western sign,
 * rokuyo, moon phase). Used by the System dashboard and by the server's
 * per-log context snapshot so both always agree for the same user/instant.
 */
export function getAstrologyReading(timeZone?: string | null, now: Date = new Date()): AstrologyReading {
  const wall = getWallClockDate(timeZone, now)
  const moon = getMoonPhase(now)
  const rokuyo = getRokuyo(wall)
  return {
    hourlyZodiac: getHourlyZodiac(wall),
    westernZodiac: getWesternZodiac(wall),
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    rokuyo,
    auspicious: rokuyo === 'Taian',
    timeZone: timeZone || null,
  }
}

// Log events that are machine bookkeeping rather than the user's own entries
const NON_PERSONAL_LOG_EVENTS = new Set(['system_snapshot', 'settings_change'])

export type AstroLogResonance = {
  /** user-authored logs that carry an astro snapshot */
  sampled: number
  /** of those, how many were written under the current moon phase */
  phaseCount: number
  /** …and on the current rokuyo */
  rokuyoCount: number
  /** …and in the current zodiac hour */
  hourCount: number
  /** the moon phase the user writes under most, or null if no sample */
  dominantPhase: string | null
  /** the zodiac hour the user writes in most, or null if no sample */
  dominantHour: string | null
}

/**
 * Logs ↔ Astrology resonance. Reads back the astro snapshot that
 * getLogContext() stamps onto every Log.context since 2026-07-27 and
 * compares it to the current ambient reading — the personalization layer:
 * not a natal chart, but "when do *you* tend to write".
 */
export function getAstroLogResonance(
  logs: Array<{ event?: string; context?: Record<string, any> | null }>,
  current: Pick<AstrologyReading, 'moonPhase' | 'rokuyo' | 'hourlyZodiac'>
): AstroLogResonance {
  const phaseTally: Record<string, number> = {}
  const hourTally: Record<string, number> = {}
  let sampled = 0
  let phaseCount = 0
  let rokuyoCount = 0
  let hourCount = 0
  for (const log of logs) {
    const ctx = log?.context
    if (!ctx || !ctx.astroMoonPhase) continue
    if (log.event && NON_PERSONAL_LOG_EVENTS.has(log.event)) continue
    sampled++
    phaseTally[ctx.astroMoonPhase] = (phaseTally[ctx.astroMoonPhase] || 0) + 1
    if (ctx.astroHourlyZodiac) hourTally[ctx.astroHourlyZodiac] = (hourTally[ctx.astroHourlyZodiac] || 0) + 1
    if (ctx.astroMoonPhase === current.moonPhase) phaseCount++
    if (ctx.astroRokuyo === current.rokuyo) rokuyoCount++
    if (ctx.astroHourlyZodiac === current.hourlyZodiac) hourCount++
  }
  const top = (t: Record<string, number>) => {
    let best: string | null = null
    for (const k of Object.keys(t)) if (best === null || t[k] > t[best]) best = k
    return best
  }
  return {
    sampled,
    phaseCount,
    rokuyoCount,
    hourCount,
    dominantPhase: top(phaseTally),
    dominantHour: top(hourTally),
  }
}
