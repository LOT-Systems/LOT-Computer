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
  // Count whole calendar days from the date's own local Y/M/D (not its UTC
  // instant) so the reading flips at the viewer's midnight. The previous
  // getTime()-based diff against a UTC anchor flipped at UTC midnight —
  // mid-evening in the Americas, mid-morning in Asia. (2026-12-04 fix)
  const dayIndex = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const anchor = Date.UTC(2000, 0, 1)
  const daysDiff = Math.round((dayIndex - anchor) / 86400000)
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

// ─────────────────────────────────────────────────────────────────────────
// Personalized ambient reading (2026-12-04)
// ─────────────────────────────────────────────────────────────────────────

/**
 * Re-express an instant as a Date whose *local* getters (getHours, getDate…)
 * return the wall-clock fields in `timeZone`. Uses Intl only, so it works
 * identically on client and server without a dayjs timezone plugin.
 * Falls back to the input Date if timeZone is empty or invalid.
 */
export function toZonedWallClock(date: Date, timeZone?: string | null): Date {
  if (!timeZone) return date
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(date)
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? NaN)
    const wall = new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
    return isNaN(wall.getTime()) ? date : wall
  } catch {
    return date
  }
}

export interface AstrologyReading {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: string
  moonPhase: string
  moonIllumination: number
  /** Taian (大安) — the most auspicious rokuyo day */
  auspicious: boolean
  /** YYYY-MM-DD in the reading's timeZone — stable per-day key */
  dayKey: string
  /** timeZone the reading was anchored to, or null for device-local */
  timeZone: string | null
}

/**
 * Single source of truth for the ambient reading. Calendar-based parts
 * (sign, zodiac hour, rokuyo) follow the user's saved timeZone; the moon
 * phase follows the absolute instant (the Moon is the same everywhere).
 * Shared by the System dashboard and server-side Logs context snapshots
 * so both always agree.
 */
export function getAstrologyReading(date: Date = new Date(), timeZone?: string | null): AstrologyReading {
  const wall = toZonedWallClock(date, timeZone)
  const moon = getMoonPhase(date)
  const rokuyo = getRokuyo(wall)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    westernZodiac: getWesternZodiac(wall),
    hourlyZodiac: getHourlyZodiac(wall),
    rokuyo,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    auspicious: rokuyo === 'Taian',
    dayKey: `${wall.getFullYear()}-${pad(wall.getMonth() + 1)}-${pad(wall.getDate())}`,
    // null when absent or invalid (toZonedWallClock fell back to device time)
    timeZone: timeZone && wall !== date ? timeZone : null,
  }
}

/** Minimal structural shape — accepts shared `Log` without importing it */
interface AstroTaggedLog {
  context?: { astroRokuyo?: string | null; astroMoonPhase?: string | null } | null
}

export interface AstroLogResonance {
  /** Logs carrying an ambient astrology snapshot at all */
  tagged: number
  /** Logs written on the same rokuyo as today */
  sameRokuyo: number
  /** Logs written under the same moon phase as now */
  sameMoonPhase: number
}

/**
 * Logs synchronization — how much of the user's own journal was written
 * under the same ambient conditions as right now. Personal history, not a
 * natal chart: it reads only the `astro*` snapshot each log already carries.
 */
export function getAstroLogResonance(logs: AstroTaggedLog[], reading: Pick<AstrologyReading, 'rokuyo' | 'moonPhase'>): AstroLogResonance {
  let tagged = 0, sameRokuyo = 0, sameMoonPhase = 0
  for (const log of logs) {
    const ctx = log?.context
    if (!ctx?.astroRokuyo) continue
    tagged++
    if (ctx.astroRokuyo === reading.rokuyo) sameRokuyo++
    if (ctx.astroMoonPhase === reading.moonPhase) sameMoonPhase++
  }
  return { tagged, sameRokuyo, sameMoonPhase }
}
