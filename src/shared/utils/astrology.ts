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
  // Known starting point: January 1, 2000 was Sensho (index 0)
  const knownRokuyoIndex = 0

  // Count whole calendar days between the date's own wall-clock Y/M/D and
  // the anchor. (2026-12-08 fix: the previous getTime() diff against a UTC
  // midnight anchor shifted the result by one day for devices east of UTC,
  // so the same calendar date could show two different rokuyo.)
  const dayMs = 1000 * 60 * 60 * 24
  const daysDiff = Math.round(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2000, 0, 1)) / dayMs
  )

  // Calculate Rokuyo index (6-day cycle); keep positive for pre-2000 dates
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

// ─── Ambient reading v2 (2026-12-08) ─────────────────────────────────────
// Single source of truth for the Astrology block, shared by the System
// dashboard (client), the QIE signal bus and the Logs context snapshot
// (server). Ambient conditions only — never a personal natal chart.

export type RokuyoWindowQuality = 'favorable' | 'neutral' | 'caution'

export interface RokuyoWindow {
  quality: RokuyoWindowQuality
  /** Short human hint, e.g. "morning favored" */
  hint: string
}

/**
 * Traditional time-of-day guidance for each rokuyo day, resolved against a
 * wall-clock hour (0–23). This is what makes the reading actionable "now"
 * rather than just a daily label:
 *   Sensho     — morning (until 14:00) favored, afternoon less so
 *   Tomobiki   — morning & evening good, midday (11–13) unfavorable
 *   Senpu      — morning unfavorable, afternoon (14:00+) favored
 *   Butsumetsu — whole day subdued
 *   Taian      — whole day favorable
 *   Shakku     — only the noon window (11–13) is favorable
 */
export function getRokuyoWindow(rokuyo: string, hour: number): RokuyoWindow {
  switch (rokuyo) {
    case 'Sensho':
      return hour < 14
        ? { quality: 'favorable', hint: 'morning favored' }
        : { quality: 'neutral', hint: 'afternoon quieter' }
    case 'Tomobiki':
      return hour >= 11 && hour < 13
        ? { quality: 'caution', hint: 'midday pause' }
        : { quality: 'favorable', hint: 'shared plans favored' }
    case 'Senpu':
      return hour < 14
        ? { quality: 'caution', hint: 'morning slower' }
        : { quality: 'favorable', hint: 'afternoon favored' }
    case 'Butsumetsu':
      return { quality: 'caution', hint: 'rest & reset' }
    case 'Taian':
      return { quality: 'favorable', hint: 'auspicious all day' }
    case 'Shakku':
      return hour >= 11 && hour < 13
        ? { quality: 'favorable', hint: 'noon window open' }
        : { quality: 'caution', hint: 'proceed gently' }
    default:
      return { quality: 'neutral', hint: '' }
  }
}

/**
 * Convert an absolute instant into a Date whose local getHours()/getDate()/
 * getMonth() readers return the wall-clock fields of `timeZone`. Uses Intl
 * only (no dayjs tz plugin) so it works identically on client and server.
 * Falls back to the instant itself when timeZone is missing or invalid.
 */
export function toZonedWallClock(instant: Date, timeZone?: string | null): Date {
  if (!timeZone) return instant
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(instant)
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0)
    return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  } catch {
    return instant
  }
}

export interface AmbientReading {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  moonPhase: string
  moonIllumination: number
  window: RokuyoWindow
  /** Wall-clock YYYY-MM-DD the reading belongs to (in the resolved timeZone) */
  dateKey: string
  /** IANA zone the reading was resolved in, or null for device/server-local */
  timeZone: string | null
}

/**
 * Full ambient reading for an instant, resolved in an optional timeZone.
 * Calendar-based parts (zodiac hour, sign, rokuyo, window) use wall-clock
 * time in that zone; the moon phase uses the absolute instant, because the
 * lunar cycle is the same moment everywhere on Earth.
 */
export function getAmbientReading(instant: Date = new Date(), timeZone?: string | null): AmbientReading {
  const wall = toZonedWallClock(instant, timeZone)
  const moon = getMoonPhase(instant)
  const rokuyo = getRokuyo(wall)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hourlyZodiac: getHourlyZodiac(wall),
    westernZodiac: getWesternZodiac(wall),
    rokuyo,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    window: getRokuyoWindow(rokuyo, wall.getHours()),
    dateKey: `${wall.getFullYear()}-${pad(wall.getMonth() + 1)}-${pad(wall.getDate())}`,
    // null when no zone was given or it was invalid (fell back to local)
    timeZone: timeZone && wall !== instant ? timeZone : null,
  }
}
