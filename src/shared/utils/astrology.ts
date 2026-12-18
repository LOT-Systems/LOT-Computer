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
 * Get Rokuyo (六曜) for the civil date carried by `date`'s local fields.
 *
 * Real rokuyo is defined on the Japanese lunisolar calendar (旧暦):
 * index = (lunar month + lunar day) % 6, so it resets at every new moon —
 * NOT a continuous 6-day cycle. The pre-2026-12 implementation counted a
 * flat 6-day cycle from 2000-01-01 and drifted out of sync with printed
 * Japanese calendars after the first month boundary. This now derives the
 * lunar date from astronomical new moons and solar terms (see
 * getLunarDate below), matching printed calendars except in rare edge
 * cases where a new moon or solar term lands within minutes of JST midnight.
 */
export function getRokuyo(date: Date): string {
  return getRokuyoForCivilDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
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
 * Calculate moon phase for an instant.
 * Returns phase name and illumination percentage.
 *
 * Moon phase is a property of the absolute instant, so only
 * `date.getTime()` matters — callers must NOT pass a wall-clock-shifted
 * Date here. Age is measured against the true (Meeus) new moons bracketing
 * the instant rather than a mean 29.53-day cycle from a single epoch,
 * which previously drifted by up to ~14h around phase boundaries.
 */
export function getMoonPhase(date: Date): { phase: string; illumination: number } {
  const { age, length } = getMoonAge(date)
  return { phase: moonPhaseName(age, length), illumination: moonIlluminationPct(age, length) }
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
// Astronomical core (2026-12-18) — isomorphic, dependency-free.
// ─────────────────────────────────────────────────────────────────────────

const DEG = Math.PI / 180
const DAY_MS = 86400000
const JD_UNIX_EPOCH = 2440587.5
const JST_OFFSET_DAYS = 9 / 24
// ΔT (TT − UT) ≈ 69s in the 2020s; Meeus returns TT.
const DELTA_T_DAYS = 69 / 86400

const toJD = (ms: number) => ms / DAY_MS + JD_UNIX_EPOCH
const fromJD = (jd: number) => (jd - JD_UNIX_EPOCH) * DAY_MS
const norm360 = (x: number) => ((x % 360) + 360) % 360

/** Julian Day (UT) of the true new moon for lunation k (k=0 ≈ 2000-01-06). Meeus ch.49. */
function trueNewMoonJD(k: number): number {
  const T = k / 1236.85
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4
  const E = 1 - 0.002516 * T - 0.0000074 * T2
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * DEG
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * DEG
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * DEG
  const O = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * DEG
  const sin = Math.sin
  jde +=
    -0.4072 * sin(Mp) + 0.17241 * E * sin(M) + 0.01608 * sin(2 * Mp) + 0.01039 * sin(2 * F) +
    0.00739 * E * sin(Mp - M) - 0.00514 * E * sin(Mp + M) + 0.00208 * E * E * sin(2 * M) -
    0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M) -
    0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) -
    0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O) - 0.00007 * sin(Mp + 2 * M) +
    0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) + 0.00003 * sin(Mp + M - 2 * F) +
    0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) + 0.00003 * sin(Mp - M + 2 * F) -
    0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp)
  return jde - DELTA_T_DAYS
}

/** Apparent solar longitude in degrees at Julian Day (UT). Meeus ch.25 low-precision. */
function solarLongitude(jd: number): number {
  const T = (jd - 2451545) / 36525
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M)
  const omega = (125.04 - 1934.136 * T) * DEG
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega))
}

/** Lunation index k whose true new moon is the latest at or before `jd`. */
function lunationAtOrBefore(jd: number): number {
  let k = Math.floor((jd - 2451550.09766) / 29.530588861)
  while (trueNewMoonJD(k + 1) <= jd) k++
  while (trueNewMoonJD(k) > jd) k--
  return k
}

/** JST civil day number (integer days since 1970-01-01 JST) for a JD. */
const jstDayNumber = (jd: number) => Math.floor(jd - JD_UNIX_EPOCH + JST_OFFSET_DAYS)
/** JD of 00:00 JST on a JST civil day number. */
const jstMidnightJD = (dayNum: number) => dayNum + JD_UNIX_EPOCH - JST_OFFSET_DAYS

/** Days since epoch for a civil Y-M-D (calendar arithmetic only, zone-free). */
const civilDayNumber = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY_MS)

/** Month number (1-12) of the lunation starting on JST day `startDay`, or null for a leap month. */
function lunarMonthNumber(startDay: number, nextStartDay: number): number | null {
  const l0 = solarLongitude(jstMidnightJD(startDay))
  const l1 = solarLongitude(jstMidnightJD(nextStartDay))
  const s0 = Math.floor(l0 / 30)
  const s1 = Math.floor(l1 / 30)
  if (s0 === s1) return null // no principal term (中気) → leap month
  const crossed = (s0 + 1) % 12 // first principal term crossed: crossed*30°
  // 330° (雨水) → month 1, 0° (春分) → 2, … 270° (冬至) → 11
  return ((crossed + 1) % 12) + 1
}

export interface LunarDate {
  month: number
  day: number
  isLeapMonth: boolean
}

/**
 * Japanese lunisolar (旧暦, Tenpō-rule) date for a civil Y-M-D.
 * Day boundaries and new moons are evaluated in JST, as printed calendars are.
 */
export function getLunarDate(year: number, month: number, day: number): LunarDate {
  const dayNum = civilDayNumber(year, month, day)
  // Latest new moon whose JST date is ≤ this civil date.
  const k = lunationAtOrBefore(jstMidnightJD(dayNum + 1) - 1e-9)
  const startDay = jstDayNumber(trueNewMoonJD(k))
  const nextStartDay = jstDayNumber(trueNewMoonJD(k + 1))
  let monthNum = lunarMonthNumber(startDay, nextStartDay)
  let isLeapMonth = false
  if (monthNum === null) {
    isLeapMonth = true
    const prevStartDay = jstDayNumber(trueNewMoonJD(k - 1))
    monthNum = lunarMonthNumber(prevStartDay, startDay) ?? 1
  }
  return { month: monthNum, day: dayNum - startDay + 1, isLeapMonth }
}

// (month + day) % 6 → rokuyo. Lunar 1/1 is always Sensho.
const ROKUYO_BY_MOD = ['Taian', 'Shakku', 'Sensho', 'Tomobiki', 'Senpu', 'Butsumetsu'] as const

// Rokuyo is a pure function of the civil date — memoize (bounded) so log
// back-fills and the 7-day Taian look-ahead stay cheap.
const rokuyoCache = new Map<number, string>()

export function getRokuyoForCivilDate(year: number, month: number, day: number): string {
  const key = civilDayNumber(year, month, day)
  const hit = rokuyoCache.get(key)
  if (hit) return hit
  const lunar = getLunarDate(year, month, day)
  const rokuyo = ROKUYO_BY_MOD[(lunar.month + lunar.day) % 6]
  if (rokuyoCache.size > 2000) rokuyoCache.clear()
  rokuyoCache.set(key, rokuyo)
  return rokuyo
}

/** Short practical reading of each rokuyo — ambient guidance, not fortune. */
export const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Act early — mornings favored',
  Tomobiki: 'Shared plans go well, noon is neutral',
  Senpu: 'Go slow — afternoons favored',
  Butsumetsu: 'Rest, close loops, avoid launches',
  Taian: 'Auspicious all day — begin things',
  Shakku: 'Caution — only midday is clear',
}

/** Moon age in days since the last true new moon, plus that lunation's length. */
export function getMoonAge(date: Date): { age: number; length: number } {
  const jd = toJD(date.getTime())
  const k = lunationAtOrBefore(jd)
  const start = trueNewMoonJD(k)
  return { age: jd - start, length: trueNewMoonJD(k + 1) - start }
}

function moonIlluminationPct(age: number, length: number): number {
  return Math.round(50 * (1 - Math.cos((age / length) * 2 * Math.PI)))
}

// Phase windows scaled to the actual lunation length (principal phases ±~0.73d).
function moonPhaseName(age: number, length: number): string {
  const f = age / length
  if (f < 0.0625) return 'New Moon'
  if (f < 0.25 - 0.025) return 'Waxing Crescent'
  if (f < 0.25 + 0.025) return 'First Quarter'
  if (f < 0.5 - 0.025) return 'Waxing Gibbous'
  if (f < 0.5 + 0.025) return 'Full Moon'
  if (f < 0.75 - 0.025) return 'Waning Gibbous'
  if (f < 0.75 + 0.025) return 'Last Quarter'
  if (f < 1 - 0.0625) return 'Waning Crescent'
  return 'New Moon'
}

/** Next full moon instant after `date` (≈ midpoint of the true lunation, ±~0.5d). */
function nextFullMoon(date: Date): Date {
  const jd = toJD(date.getTime())
  let k = lunationAtOrBefore(jd)
  for (;;) {
    const full = trueNewMoonJD(k) + (trueNewMoonJD(k + 1) - trueNewMoonJD(k)) / 2
    if (full > jd) return new Date(fromJD(full))
    k++
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Time-zone aware wall clock — Intl-based so it behaves identically in the
// browser and on the server regardless of the process's own zone.
// ─────────────────────────────────────────────────────────────────────────

export interface WallClock { year: number; month: number; day: number; hour: number; minute: number }

export function getWallClock(instant: Date, timeZone?: string | null): WallClock {
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
      }).formatToParts(instant)
      const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
      const wc = { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') % 24, minute: get('minute') }
      if (Object.values(wc).every(Number.isFinite)) return wc
    } catch {
      // invalid/unknown zone → fall through to process-local time
    }
  }
  return {
    year: instant.getFullYear(), month: instant.getMonth() + 1, day: instant.getDate(),
    hour: instant.getHours(), minute: instant.getMinutes(),
  }
}

const wallClockAsLocalDate = (wc: WallClock) => new Date(wc.year, wc.month - 1, wc.day, wc.hour, wc.minute)

export interface AstrologyReading {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  lunarMonth: number
  lunarDay: number
  isLeapMonth: boolean
  moonPhase: string
  moonIllumination: number
  /** Days since new moon, 1 decimal */
  moonAge: number
  /** Whole days until the next Taian (0 = today) within the next 6 days, else null */
  daysUntilTaian: number | null
  /** Whole days until the next full moon (0 = today) */
  daysUntilFullMoon: number
}

/**
 * One ambient reading for an instant as seen from `timeZone` (the user's
 * saved zone when known, else the runtime's local zone). Shared by the
 * System dashboard and server-side Logs snapshots so both always agree.
 */
export function getAstrologyReading(instant: Date = new Date(), timeZone?: string | null): AstrologyReading {
  const wc = getWallClock(instant, timeZone)
  const local = wallClockAsLocalDate(wc)
  const lunar = getLunarDate(wc.year, wc.month, wc.day)
  const rokuyo = getRokuyoForCivilDate(wc.year, wc.month, wc.day)
  const { age, length } = getMoonAge(instant)

  let daysUntilTaian: number | null = null
  for (let i = 0; i <= 6; i++) {
    const d = new Date(Date.UTC(wc.year, wc.month - 1, wc.day + i))
    if (getRokuyoForCivilDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()) === 'Taian') {
      daysUntilTaian = i
      break
    }
  }

  const fullWc = getWallClock(nextFullMoon(instant), timeZone)
  const daysUntilFullMoon = civilDayNumber(fullWc.year, fullWc.month, fullWc.day) - civilDayNumber(wc.year, wc.month, wc.day)

  return {
    westernZodiac: getWesternZodiac(local),
    hourlyZodiac: getHourlyZodiac(local),
    rokuyo,
    rokuyoGuidance: ROKUYO_GUIDANCE[rokuyo],
    lunarMonth: lunar.month,
    lunarDay: lunar.day,
    isLeapMonth: lunar.isLeapMonth,
    moonPhase: moonPhaseName(age, length),
    moonIllumination: moonIlluminationPct(age, length),
    moonAge: Math.round(age * 10) / 10,
    daysUntilTaian,
    daysUntilFullMoon,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Logs synchronization — the user's personal "astro rhythm".
// Derived from when they actually write, not from birth data.
// ─────────────────────────────────────────────────────────────────────────

export interface AstroLogLike {
  createdAt: Date | string
  context?: {
    timeZone?: string | null
    astroHourlyZodiac?: string | null
    astroMoonPhase?: string | null
    astroRokuyo?: string | null
  } | null
}

export interface AstroRhythm {
  sampleSize: number
  /** Zodiac hour the user logs in most often */
  peakHour: string
  peakHourShare: number
  /** Moon phase the user logs in most often */
  peakMoonPhase: string
  /** Rokuyo the user logs on most often */
  peakRokuyo: string
  /** Entry count per rokuyo (lets the dashboard say "N entries on Taian days") */
  countByRokuyo: Record<string, number>
}

function mode(counts: Record<string, number>): [string, number] {
  let best: [string, number] = ['', 0]
  for (const [k, v] of Object.entries(counts)) if (v > best[1]) best = [k, v]
  return best
}

/**
 * Summarize when the user writes, in astro terms. Uses the snapshot stored
 * on each log's context when present (post-2026-07-27 entries) and
 * back-fills older entries from createdAt + the log's saved timeZone, so
 * the full journal history counts. Returns null below `minSample`.
 */
export function summarizeAstroRhythm(logs: AstroLogLike[], minSample = 5, maxLogs = 500): AstroRhythm | null {
  const hours: Record<string, number> = {}
  const phases: Record<string, number> = {}
  const rokuyos: Record<string, number> = {}
  let n = 0
  for (const log of logs.slice(0, maxLogs)) {
    const instant = new Date(log.createdAt)
    if (!Number.isFinite(instant.getTime())) continue
    const ctx = log.context || {}
    let hour = ctx.astroHourlyZodiac
    let phase = ctx.astroMoonPhase
    let rokuyo = ctx.astroRokuyo
    if (!hour || !phase || !rokuyo) {
      const wc = getWallClock(instant, ctx.timeZone)
      hour = hour || getHourlyZodiac(wallClockAsLocalDate(wc))
      phase = phase || getMoonPhase(instant).phase
      rokuyo = rokuyo || getRokuyoForCivilDate(wc.year, wc.month, wc.day)
    }
    hours[hour] = (hours[hour] || 0) + 1
    phases[phase] = (phases[phase] || 0) + 1
    rokuyos[rokuyo] = (rokuyos[rokuyo] || 0) + 1
    n++
  }
  if (n < minSample) return null
  const [peakHour, peakHourCount] = mode(hours)
  return {
    sampleSize: n,
    peakHour,
    peakHourShare: Math.round((peakHourCount / n) * 100),
    peakMoonPhase: mode(phases)[0],
    peakRokuyo: mode(rokuyos)[0],
    countByRokuyo: rokuyos,
  }
}
