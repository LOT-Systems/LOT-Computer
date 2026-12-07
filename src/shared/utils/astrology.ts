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
  // Day index is derived from the date's LOCAL calendar fields (projected
  // onto UTC midnights) rather than raw epoch-ms against a UTC anchor.
  // The old epoch-ms diff flipped the rokuyo at UTC midnight instead of
  // local midnight — e.g. 19:00 in New York already showed tomorrow, and
  // Tokyo showed yesterday until 09:00. (2026-12-07 fix)
  const knownDay = Date.UTC(2000, 0, 1)
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((localDay - knownDay) / (1000 * 60 * 60 * 24))

  // Calculate Rokuyo index (6-day cycle); keep it non-negative pre-2000
  const rokuyoIndex = ((daysDiff % 6) + 6) % 6

  return ROKUYO[rokuyoIndex]
}

/**
 * Rokuyo timing guidance — each of the six days traditionally favors a
 * different window of the day. Combined with the current hour this tells the
 * user (and the QIE) whether "now" sits inside the day's favored window.
 *
 *   Sensho      先勝  morning favored (before 14:00)
 *   Tomobiki    友引  favored except around noon (11:00–13:00)
 *   Senpu       先負  afternoon favored (from 14:00)
 *   Butsumetsu  仏滅  quiet day — nothing favored, good for rest/endings
 *   Taian       大安  favored all day
 *   Shakku      赤口  only noon favored (11:00–13:00)
 */
export type RokuyoWindow = 'morning' | 'not-noon' | 'afternoon' | 'none' | 'all-day' | 'noon'

export interface RokuyoGuidance {
  window: RokuyoWindow
  label: string
  isFavoredNow: boolean
}

const ROKUYO_WINDOWS: Record<string, { window: RokuyoWindow; label: string }> = {
  Sensho: { window: 'morning', label: 'Morning favored' },
  Tomobiki: { window: 'not-noon', label: 'Favored except noon' },
  Senpu: { window: 'afternoon', label: 'Afternoon favored' },
  Butsumetsu: { window: 'none', label: 'Quiet day' },
  Taian: { window: 'all-day', label: 'Favored all day' },
  Shakku: { window: 'noon', label: 'Noon favored' },
}

export function getRokuyoGuidance(rokuyo: string, hour: number): RokuyoGuidance {
  const entry = ROKUYO_WINDOWS[rokuyo] ?? { window: 'none' as RokuyoWindow, label: 'Quiet day' }
  const isNoon = hour >= 11 && hour < 13
  let isFavoredNow: boolean
  switch (entry.window) {
    case 'morning': isFavoredNow = hour < 14; break
    case 'afternoon': isFavoredNow = hour >= 14; break
    case 'not-noon': isFavoredNow = !isNoon; break
    case 'noon': isFavoredNow = isNoon; break
    case 'all-day': isFavoredNow = true; break
    default: isFavoredNow = false
  }
  return { window: entry.window, label: entry.label, isFavoredNow }
}

/**
 * Logs ↔ Astrology resonance — reads back the ambient astro snapshot that
 * getLogContext() stamps onto every Log.context, and summarizes how the
 * user's own entries distribute across moon phases / rokuyo days.
 * Personalization without birth data: it learns from what the user wrote
 * and when, not from a natal chart.
 */
export interface AstroLogContext {
  astroRokuyo?: string | null
  astroMoonPhase?: string | null
}

export interface AstroLogResonance {
  tagged: number          // entries carrying an astro snapshot
  phaseCount: number      // entries written under the current moon phase
  rokuyoCount: number     // entries written on the current rokuyo day
  topPhase: string | null // the moon phase the user writes under most
}

export function getAstroLogResonance(
  contexts: Array<AstroLogContext | null | undefined>,
  current: { moonPhase: string; rokuyo: string }
): AstroLogResonance {
  let tagged = 0
  let phaseCount = 0
  let rokuyoCount = 0
  const byPhase: Record<string, number> = {}
  for (const ctx of contexts) {
    if (!ctx || !ctx.astroMoonPhase) continue
    tagged++
    byPhase[ctx.astroMoonPhase] = (byPhase[ctx.astroMoonPhase] || 0) + 1
    if (ctx.astroMoonPhase === current.moonPhase) phaseCount++
    if (ctx.astroRokuyo === current.rokuyo) rokuyoCount++
  }
  let topPhase: string | null = null
  let topCount = 0
  for (const [phase, count] of Object.entries(byPhase)) {
    if (count > topCount) { topPhase = phase; topCount = count }
  }
  return { tagged, phaseCount, rokuyoCount, topPhase }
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
