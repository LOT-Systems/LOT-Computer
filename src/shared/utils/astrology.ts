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
  // Count whole *local calendar* days (the Date's own y/m/d fields) rather
  // than raw elapsed ms against a UTC-midnight epoch — the old ms-diff flipped
  // the rokuyo at UTC midnight, i.e. mid-afternoon/evening for users in the
  // Americas, so the "day" quality changed hours before their day did.
  const knownRokuyoIndex = 0
  const localDayUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((localDayUtc - Date.UTC(2000, 0, 1)) / 86400000)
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

// ─────────────────────────────────────────────────────────────────────────────
// v2 (2026-11-30) — unified, timeZone-aware ambient reading + Logs echo.
// Still strictly ambient conditions (no natal chart / birth data).
// ─────────────────────────────────────────────────────────────────────────────

/** Short plain-language guidance for each rokuyo day quality. */
export const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Good for shared plans',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Rest, avoid launches',
  Taian: 'Auspicious all day',
  Shakku: 'Noon only, take care',
}

export type AstrologyReading = {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  moonPhase: string
  moonIllumination: number
  moonEmoji: string
  auspicious: boolean
  /** YYYY-MM-DD in the reading's timeZone — the day the reading belongs to */
  dateKey: string
  timeZone: string | null
}

/**
 * Wall-clock Date for `instant` as seen in `timeZone`. The returned Date's
 * local getters (getHours/getDate/…) carry the target zone's wall-clock
 * fields, which is what the hour/sign/rokuyo readers consume. Falls back to
 * the runtime's local time when timeZone is missing or invalid.
 */
export function toZonedWallClock(instant: Date, timeZone?: string | null): Date {
  if (!timeZone) return new Date(instant.getTime())
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(instant)
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0)
    return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  } catch {
    return new Date(instant.getTime())
  }
}

/**
 * Single source of truth for the ambient reading — used by the dashboard
 * Astrology block AND the server Logs context snapshot, so both always agree.
 * Calendar/hour readings use the user's wall clock; the moon uses the real
 * instant (the moon's age doesn't depend on which zone you look from).
 */
export function getAstrologyReading(instant: Date = new Date(), timeZone?: string | null): AstrologyReading {
  const wall = toZonedWallClock(instant, timeZone)
  const moon = getMoonPhase(instant)
  const rokuyo = getRokuyo(wall)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hourlyZodiac: getHourlyZodiac(wall),
    westernZodiac: getWesternZodiac(wall),
    rokuyo,
    rokuyoGuidance: ROKUYO_GUIDANCE[rokuyo] ?? '',
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonEmoji: getMoonEmoji(moon.phase),
    auspicious: rokuyo === 'Taian',
    dateKey: `${wall.getFullYear()}-${pad(wall.getMonth() + 1)}-${pad(wall.getDate())}`,
    timeZone: timeZone ?? null,
  }
}

type EchoLog = {
  event: string
  createdAt: Date | string
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
}

export type AstrologyEcho = {
  /** past log entries written under the current moon phase */
  moonEntries: number
  /** most frequent emotionalState among check-ins under this moon phase */
  moonMood: string | null
  moonMoodCount: number
  /** past log entries written under the current rokuyo */
  rokuyoEntries: number
  /** most frequent emotionalState among check-ins under this rokuyo */
  rokuyoMood: string | null
  /** one-line summary for the block, or null when there's no history yet */
  line: string | null
}

const ECHO_MIN_MOOD_SAMPLES = 2

function topMood(counts: Map<string, number>): [string | null, number] {
  let best: string | null = null
  let n = 0
  counts.forEach((c, k) => { if (c > n) { best = k; n = c } })
  return [best, n]
}

/**
 * Personal echo of the current ambient reading, derived from the user's own
 * Logs history: every log since 2026-07-27 snapshots the ambient reading in
 * `context.astro*`, so we can ask "what was I like the last times the moon
 * looked like this?". Entries from the current day are excluded so today
 * doesn't echo itself. Pure + isomorphic; no network.
 */
export function getAstrologyEcho(logs: EchoLog[], reading: AstrologyReading): AstrologyEcho {
  const moonMoods = new Map<string, number>()
  const rokuyoMoods = new Map<string, number>()
  let moonEntries = 0
  let rokuyoEntries = 0
  for (const log of logs) {
    const ctx = log.context
    if (!ctx || !ctx.astroMoonPhase) continue
    const created = new Date(log.createdAt as any)
    if (Number.isNaN(created.getTime())) continue
    if (getAstrologyReading(created, reading.timeZone).dateKey === reading.dateKey) continue
    const mood = log.event === 'emotional_checkin' ? (log.metadata?.emotionalState as string | undefined) : undefined
    if (ctx.astroMoonPhase === reading.moonPhase) {
      moonEntries++
      if (mood) moonMoods.set(mood, (moonMoods.get(mood) ?? 0) + 1)
    }
    if (ctx.astroRokuyo === reading.rokuyo) {
      rokuyoEntries++
      if (mood) rokuyoMoods.set(mood, (rokuyoMoods.get(mood) ?? 0) + 1)
    }
  }
  const [moonMood, moonMoodCount] = topMood(moonMoods)
  const [rokuyoMood, rokuyoMoodCount] = topMood(rokuyoMoods)
  let line: string | null = null
  if (moonMood && moonMoodCount >= ECHO_MIN_MOOD_SAMPLES) {
    line = `Past ${reading.moonPhase} moons: mostly ${moonMood}`
  } else if (rokuyoMood && rokuyoMoodCount >= ECHO_MIN_MOOD_SAMPLES) {
    line = `Past ${reading.rokuyo} days: mostly ${rokuyoMood}`
  } else if (moonEntries > 0) {
    line = `${moonEntries} past ${moonEntries === 1 ? 'entry' : 'entries'} under ${reading.moonPhase}`
  }
  return {
    moonEntries,
    moonMood: moonMoodCount >= ECHO_MIN_MOOD_SAMPLES ? moonMood : null,
    moonMoodCount,
    rokuyoEntries,
    rokuyoMood: rokuyoMoodCount >= ECHO_MIN_MOOD_SAMPLES ? rokuyoMood : null,
    line,
  }
}
