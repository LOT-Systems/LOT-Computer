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

// Rokuyo (六曜) - indexed by (lunar month + lunar day) mod 6
const ROKUYO = [
  'Taian',       // 大安 - Very auspicious day
  'Shakku',      // 赤口 - Caution needed
  'Sensho',      // 先勝 - Morning is better
  'Tomobiki',    // 友引 - Good day (avoid funerals)
  'Senpu',       // 先負 - Afternoon is better
  'Butsumetsu',  // 仏滅 - Inauspicious day
] as const

/** Short traditional character of each rokuyo day. */
export const ROKUYO_MEANING: Record<string, string> = {
  Taian: 'All activities favored',
  Shakku: 'Caution, only midday favored',
  Sensho: 'Morning fortune, early action favored',
  Tomobiki: 'Good for celebrations',
  Senpu: 'Afternoon fortune, unhurried morning',
  Butsumetsu: 'Rest recommended',
}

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

// Lunar month/day via the runtime's built-in East Asian lunisolar calendar.
// Pinned to UTC and always fed noon UTC of the wanted civil date, so the
// result never depends on the machine's own timeZone.
let lunarFormatter: Intl.DateTimeFormat | null = null
const rokuyoCache = new Map<string, string | null>()

function rokuyoForCivilDate(year: number, month: number, day: number): string | null {
  const key = `${year}-${month}-${day}`
  const cached = rokuyoCache.get(key)
  if (cached !== undefined) return cached

  let result: string | null = null
  try {
    lunarFormatter ??= new Intl.DateTimeFormat('en-u-ca-chinese', {
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    })
    // A runtime without this calendar silently falls back to Gregorian,
    // which would give a confident wrong answer: report nothing instead.
    if (lunarFormatter.resolvedOptions().calendar === 'chinese') {
      const parts = lunarFormatter.formatToParts(new Date(Date.UTC(year, month - 1, day, 12)))
      // Leap months read "6bis" and take the number of the month they repeat
      const lunarMonth = parseInt(parts.find(p => p.type === 'month')?.value ?? '', 10)
      const lunarDay = parseInt(parts.find(p => p.type === 'day')?.value ?? '', 10)
      if (lunarMonth && lunarDay) result = ROKUYO[(lunarMonth + lunarDay) % 6]
    }
  } catch {
    result = null
  }
  rokuyoCache.set(key, result)
  return result
}

/**
 * Get Rokuyo (六曜) for the date's local calendar day.
 * The cycle restarts at every lunar month, so it is derived from the lunar
 * date rather than by counting days. Null if the runtime has no lunar calendar.
 */
export function getRokuyo(date: Date): string | null {
  return rokuyoForCivilDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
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

// ─── Ambient reading ─────────────────────────────────────────────────────────

export type AmbientReading = {
  /** Civil date in the reading's timeZone, YYYY-MM-DD */
  dateKey: string
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string | null
  moonPhase: string
  moonIllumination: number
}

const zoneFormatters = new Map<string, Intl.DateTimeFormat>()

function getZoneFormatter(timeZone: string): Intl.DateTimeFormat | null {
  const cached = zoneFormatters.get(timeZone)
  if (cached) return cached
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
    })
    zoneFormatters.set(timeZone, formatter)
    return formatter
  } catch {
    return null // invalid timeZone name
  }
}

/**
 * The ambient conditions at an instant, as seen from a timeZone (falls back to
 * the runtime's own). Single source for the dashboard, Logs and QIE signal, so
 * the same moment always reads the same everywhere.
 */
export function getAmbientReading(instant: Date, timeZone?: string | null): AmbientReading {
  // Local-field Date carrying the zone's wall clock, for the getters above
  let wall = instant
  const formatter = timeZone ? getZoneFormatter(timeZone) : null
  if (formatter) {
    const f: Record<string, number> = {}
    for (const { type, value } of formatter.formatToParts(instant)) f[type] = Number(value)
    wall = new Date(f.year, f.month - 1, f.day, f.hour)
  }
  // The moon is the same for everyone: use the true instant, not the wall clock
  const moon = getMoonPhase(instant)
  const pad = (n: number) => String(n).padStart(2, '0')

  return {
    dateKey: `${wall.getFullYear()}-${pad(wall.getMonth() + 1)}-${pad(wall.getDate())}`,
    hourlyZodiac: getHourlyZodiac(wall),
    westernZodiac: getWesternZodiac(wall),
    rokuyo: getRokuyo(wall),
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
  }
}

/** Start and end hour (0-23) governed by an hourly zodiac animal */
export function getZodiacHourRange(animal: string): { start: number; end: number } | null {
  const index = (JAPANESE_ZODIAC as readonly string[]).indexOf(animal)
  if (index < 0) return null
  const start = (index * 2 + 23) % 24
  return { start, end: (start + 2) % 24 }
}

// ─── Personal layer (the user's own Logs, no birth data) ─────────────────────

// Entries the user made themselves. Background-job and system events are left
// out: they would measure the scheduler, not the person.
const USER_ENTRY_EVENTS = new Set([
  'note', 'answer', 'emotional_checkin', 'chat_message', 'calendar_entry',
  'plan_set', 'intention', 'goal_set',
  'self_care_complete', 'self_care_completed',
])

const MIN_ENTRIES_FOR_HOUR = 10
const MIN_CHECKINS_FOR_MOOD = 3

type AstrologyLog = {
  event: string
  text?: string | null
  createdAt: Date | string
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
}

export type PersonalAstrology = {
  entries: number
  todayEntries: number
  /** Zodiac hour holding most of the user's entries; null until enough data */
  peakHour: { animal: string; count: number } | null
  /** Most frequent check-in state under the current moon phase */
  phaseMood: { state: string; count: number; total: number } | null
}

function topEntry(counts: Map<string, number>): [string, number] | null {
  let top: [string, number] | null = null
  counts.forEach((count, key) => {
    if (!top || count > top[1]) top = [key, count]
  })
  return top
}

/**
 * Relate the current ambient reading to the user's own log history. Readings
 * are recomputed from createdAt, so entries older than the astrology context
 * snapshot (or saved with the pre-lunar rokuyo) count correctly too.
 */
export function getPersonalAstrology(
  logs: AstrologyLog[],
  current: AmbientReading,
  timeZone?: string | null
): PersonalAstrology {
  const hours = new Map<string, number>()
  const moods = new Map<string, number>()
  let entries = 0
  let todayEntries = 0
  let checkIns = 0

  for (const log of logs) {
    if (!USER_ENTRY_EVENTS.has(log.event)) continue
    if (log.event === 'note' && !log.text?.trim()) continue // empty draft
    const createdAt = new Date(log.createdAt)
    if (Number.isNaN(createdAt.getTime())) continue

    const reading = getAmbientReading(createdAt, log.context?.timeZone || timeZone)
    entries++
    if (reading.dateKey === current.dateKey) todayEntries++
    hours.set(reading.hourlyZodiac, (hours.get(reading.hourlyZodiac) || 0) + 1)

    const state = log.metadata?.emotionalState
    if (log.event === 'emotional_checkin' && state && reading.moonPhase === current.moonPhase) {
      checkIns++
      moods.set(state, (moods.get(state) || 0) + 1)
    }
  }

  const hour = entries >= MIN_ENTRIES_FOR_HOUR ? topEntry(hours) : null
  const mood = checkIns >= MIN_CHECKINS_FOR_MOOD ? topEntry(moods) : null
  return {
    entries,
    todayEntries,
    peakHour: hour && { animal: hour[0], count: hour[1] },
    phaseMood: mood && { state: mood[0], count: mood[1], total: checkIns },
  }
}
