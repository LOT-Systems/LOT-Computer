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

  // Count whole *local calendar* days since the anchor. The previous
  // getTime()-vs-UTC-midnight subtraction flipped the rokuyo at UTC
  // midnight, i.e. mid-afternoon/evening for Americas users, so the
  // dashboard and Logs could disagree for part of the day.
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((localDay - Date.UTC(2000, 0, 1)) / (1000 * 60 * 60 * 24))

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

// Short, plain-language meaning of each rokuyo day — surfaced on the
// dashboard and in the QIE signal so other widgets can key off it.
const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Good for shared plans',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Quiet day, go slow',
  Taian: 'Auspicious all day',
  Shakku: 'Midday only, take care',
}

export function getRokuyoGuidance(rokuyo: string): string {
  return ROKUYO_GUIDANCE[rokuyo] || ''
}

/**
 * Wall-clock Date for `instant` as seen in `timeZone`, built with the local
 * Date constructor so getHours()/getMonth()/getDate() read the zone's
 * wall-clock fields. Isomorphic (Intl only) — works in browser and server.
 * Falls back to the instant itself for a missing/invalid zone.
 */
export function toZonedWallClock(instant: Date, timeZone?: string | null): Date {
  if (!timeZone) return instant
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(instant)
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
    return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  } catch {
    return instant
  }
}

export type AmbientReading = {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  auspicious: boolean
  moonPhase: string
  moonIllumination: number
  moonEmoji: string
  /** YYYY-MM-DD in the reading's timeZone */
  localDate: string
}

/**
 * The single source of truth for the Astrology block. Used by the System
 * dashboard AND by getLogContext() on the server, so the reading shown on
 * screen is exactly the one stamped onto Logs entries.
 *
 * Calendar-based values (zodiac hour/sign, rokuyo) read the user's
 * timeZone wall-clock; the moon phase is computed from the true instant
 * (it's a global astronomical event, not a local one).
 */
export function getAmbientReading(instant: Date = new Date(), timeZone?: string | null): AmbientReading {
  const local = toZonedWallClock(instant, timeZone)
  const moon = getMoonPhase(instant)
  const rokuyo = getRokuyo(local)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    westernZodiac: getWesternZodiac(local),
    hourlyZodiac: getHourlyZodiac(local),
    rokuyo,
    rokuyoGuidance: getRokuyoGuidance(rokuyo),
    auspicious: rokuyo === 'Taian',
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonEmoji: getMoonEmoji(moon.phase),
    localDate: `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`,
  }
}

type AstroLogLike = { context?: { astroRokuyo?: string | null; astroMoonPhase?: string | null } | null }

/**
 * Personal resonance from the user's own Logs: how many past entries were
 * written under the current moon phase / rokuyo. Derived purely from the
 * ambient snapshots getLogContext() already stores — no birth data.
 */
export function getAstroLogResonance(logs: AstroLogLike[], reading: Pick<AmbientReading, 'moonPhase' | 'rokuyo'>) {
  let moonPhaseLogs = 0
  let rokuyoLogs = 0
  let stamped = 0
  for (const log of logs) {
    const ctx = log?.context
    if (!ctx?.astroRokuyo) continue
    stamped++
    if (ctx.astroMoonPhase === reading.moonPhase) moonPhaseLogs++
    if (ctx.astroRokuyo === reading.rokuyo) rokuyoLogs++
  }
  return { moonPhaseLogs, rokuyoLogs, stamped }
}
