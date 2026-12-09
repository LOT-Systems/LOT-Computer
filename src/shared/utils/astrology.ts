/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Astrology utility functions — ambient conditions only (zodiac hour, Western
 * season sign, rokuyo, moon phase). Not a personal natal chart.
 *
 * v2 (2026-12-09): true lunar engine. Rokuyo is now computed on the real
 * Japanese lunisolar calendar and moon phase from true (not mean) new moons.
 * Pure math, isomorphic (client + server), no external API.
 */

// Japanese zodiac animals (12-year cycle starting from 1900 = Rat)
const JAPANESE_ZODIAC = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'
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
  const index = (((year - 1900) % 12) + 12) % 12
  return JAPANESE_ZODIAC[index]
}

/**
 * Get hourly Japanese zodiac animal based on time of day
 * Each animal governs a 2-hour period (Rat = 23:00–01:00)
 */
export function getHourlyZodiac(date: Date): string {
  const hour = date.getHours()
  return JAPANESE_ZODIAC[Math.floor(((hour + 1) % 24) / 2)]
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
      if (month === startMonth && day >= startDay) return zodiac.sign
      if (month === endMonth && day <= endDay) return zodiac.sign
      if (month > startMonth && month < endMonth) return zodiac.sign
    }
  }

  return 'Unknown'
}

// ─────────────────────────────────────────────────────────────────────────
// Lunar engine
//
// Rokuyo is NOT a free-running 6-day cycle: it is defined on the Japanese
// lunisolar calendar as (lunarMonth + lunarDay) % 6, so it resets at every
// new moon. v1 used a fixed 6-day modulo from 2000-01-01 and drifted off the
// real calendar. v2 computes true new moons (Meeus, Astronomical Algorithms
// ch. 49 — accurate to minutes) and the principal solar terms (中気) that
// number each lunar month, reckoned in JST as the traditional calendar is.
// ─────────────────────────────────────────────────────────────────────────

const DAY_MS = 86400000
const JST_OFFSET_MS = 9 * 3600000
const RAD = Math.PI / 180
const SYNODIC_MONTH = 29.530588861
const NEW_MOON_EPOCH_JD = 2451550.09766 // k = 0 ≈ 2000-01-06

function jdToMs(jd: number): number {
  return (jd - 2440587.5) * DAY_MS
}

function msToJd(ms: number): number {
  return ms / DAY_MS + 2440587.5
}

/** True new moon number k (k = 0 ≈ 2000-01-06), as UTC epoch ms. */
export function getTrueNewMoon(k: number): number {
  const T = k / 1236.85
  const T2 = T * T
  const T3 = T2 * T
  const T4 = T3 * T
  let jde =
    NEW_MOON_EPOCH_JD + SYNODIC_MONTH * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4
  const E = 1 - 0.002516 * T - 0.0000074 * T2
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * RAD
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * RAD
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * RAD
  const Om = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * RAD
  jde +=
    -0.4072 * Math.sin(Mp) +
    0.17241 * E * Math.sin(M) +
    0.01608 * Math.sin(2 * Mp) +
    0.01039 * Math.sin(2 * F) +
    0.00739 * E * Math.sin(Mp - M) -
    0.00514 * E * Math.sin(Mp + M) +
    0.00208 * E * E * Math.sin(2 * M) -
    0.00111 * Math.sin(Mp - 2 * F) -
    0.00057 * Math.sin(Mp + 2 * F) +
    0.00056 * E * Math.sin(2 * Mp + M) -
    0.00042 * Math.sin(3 * Mp) +
    0.00042 * E * Math.sin(M + 2 * F) +
    0.00038 * E * Math.sin(M - 2 * F) -
    0.00024 * E * Math.sin(2 * Mp - M) -
    0.00017 * Math.sin(Om) -
    0.00007 * Math.sin(Mp + 2 * M) +
    0.00004 * Math.sin(2 * Mp - 2 * F) +
    0.00004 * Math.sin(3 * M) +
    0.00003 * Math.sin(Mp + M - 2 * F) +
    0.00003 * Math.sin(2 * Mp + 2 * F) -
    0.00003 * Math.sin(Mp + M + 2 * F) +
    0.00003 * Math.sin(Mp - M + 2 * F) -
    0.00002 * Math.sin(Mp - M - 2 * F) -
    0.00002 * Math.sin(3 * Mp + M) +
    0.00002 * Math.sin(4 * Mp)
  // ΔT (~70 s) is negligible at day resolution.
  return jdToMs(jde)
}

/** Apparent solar longitude in degrees [0, 360) — low precision (~0.01°). */
export function getSunLongitude(ms: number): number {
  const n = msToJd(ms) - 2451545.0
  const L = 280.46 + 0.9856474 * n
  const g = (357.528 + 0.9856003 * n) * RAD
  const lambda = L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)
  return ((lambda % 360) + 360) % 360
}

/** Lunation k such that newMoon(k) ≤ ms < newMoon(k + 1). */
function lunationAt(ms: number): number {
  let k = Math.floor((ms - jdToMs(NEW_MOON_EPOCH_JD)) / (SYNODIC_MONTH * DAY_MS))
  while (getTrueNewMoon(k) > ms) k -= 1
  while (getTrueNewMoon(k + 1) <= ms) k += 1
  return k
}

/** Civil day number (days since 1970-01-01) of a UTC instant, reckoned in JST. */
function jstDayNumber(ms: number): number {
  return Math.floor((ms + JST_OFFSET_MS) / DAY_MS)
}

/** Day number of a Date's wall-clock calendar day (read via local getters). */
function civilDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
}

/**
 * Month number (1–12) of lunation k, or null when it contains no principal
 * solar term (a leap month, 閏月). The principal term at solar longitude L
 * (a multiple of 30°) numbers its month ((L / 30) + 2) mod 12 — e.g. 330°
 * (雨水, ~Feb 19) → month 1, 270° (冬至) → month 11.
 */
function lunationMonth(k: number): number | null {
  const startDay = jstDayNumber(getTrueNewMoon(k))
  const nextDay = jstDayNumber(getTrueNewMoon(k + 1))
  const startMs = startDay * DAY_MS - JST_OFFSET_MS // JST midnight
  const endMs = nextDay * DAY_MS - JST_OFFSET_MS
  const a = Math.floor(getSunLongitude(startMs) / 30)
  const b = Math.floor(getSunLongitude(endMs) / 30)
  if (a === b) return null
  return ((b + 2) % 12) || 12
}

export interface LunarDate {
  month: number // 1–12
  day: number // 1–30
  isLeapMonth: boolean
}

/**
 * Japanese lunisolar (旧暦) date for a wall-clock calendar date. Only the
 * calendar Y/M/D of `date` is read (via local getters), so a timeZone-shifted
 * wall-clock Date — as the server builds for Logs — yields the user's own day.
 */
export function getLunarDate(date: Date): LunarDate {
  const dayNumber = civilDayNumber(date)
  // Noon JST of that civil day sits safely inside one JST day.
  let k = lunationAt(dayNumber * DAY_MS + 3 * 3600000)
  let startDay = jstDayNumber(getTrueNewMoon(k))
  if (startDay > dayNumber) {
    k -= 1
    startDay = jstDayNumber(getTrueNewMoon(k))
  } else if (jstDayNumber(getTrueNewMoon(k + 1)) <= dayNumber) {
    k += 1
    startDay = jstDayNumber(getTrueNewMoon(k))
  }
  let month = lunationMonth(k)
  let isLeapMonth = false
  if (month === null) {
    isLeapMonth = true
    month = lunationMonth(k - 1) ?? 12
  }
  return { month, day: dayNumber - startDay + 1, isLeapMonth }
}

// Rokuyo (六曜) indexed by (lunarMonth + lunarDay) % 6.
const ROKUYO_BY_SUM = [
  'Taian',      // 大安 - Very auspicious day
  'Shakku',     // 赤口 - Caution; only noon favored
  'Sensho',     // 先勝 - Morning is better
  'Tomobiki',   // 友引 - Good day except noon (avoid funerals)
  'Senpu',      // 先負 - Afternoon is better
  'Butsumetsu', // 仏滅 - Inauspicious day
] as const

/**
 * Get Rokuyo (六曜) for a wall-clock calendar date — the true lunisolar rule
 * (lunarMonth + lunarDay) % 6. Lunar 1/1 is always Sensho.
 */
export function getRokuyo(date: Date): string {
  const { month, day } = getLunarDate(date)
  return ROKUYO_BY_SUM[(month + day) % 6]
}

export type RokuyoTiming = 'favored' | 'neutral' | 'caution'

/**
 * Traditional time-of-day guidance for a rokuyo at a wall-clock hour.
 * Ambient guidance only — the day's "weather", not a prediction.
 */
export function getRokuyoTiming(rokuyo: string, hour: number): { timing: RokuyoTiming; hint: string } {
  const noon = hour >= 11 && hour < 13
  switch (rokuyo) {
    case 'Taian':
      return { timing: 'favored', hint: 'Favored all day' }
    case 'Butsumetsu':
      return { timing: 'caution', hint: 'Quiet day · rest, finish, release' }
    case 'Sensho':
      return hour < 12
        ? { timing: 'favored', hint: 'Morning favored · act early' }
        : { timing: 'caution', hint: 'Morning was favored · slow down' }
    case 'Senpu':
      return hour < 12
        ? { timing: 'caution', hint: 'Afternoon favored · ease in' }
        : { timing: 'favored', hint: 'Afternoon favored · act now' }
    case 'Tomobiki':
      return noon
        ? { timing: 'caution', hint: 'Noon is the lull · pause' }
        : { timing: 'favored', hint: 'Favored except noon · share' }
    case 'Shakku':
      return noon
        ? { timing: 'favored', hint: 'Noon window open · act now' }
        : { timing: 'caution', hint: 'Only noon favored · go gently' }
    default:
      return { timing: 'neutral', hint: '' }
  }
}

const MOON_PHASES = [
  'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
  'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent',
] as const

/**
 * Moon phase for an instant (absolute time — do NOT pass a timeZone-shifted
 * wall-clock Date). v2 measures age between the bracketing true new moons
 * instead of a mean 29.53-day cycle, so phase names and illumination track
 * the real sky to within hours. Principal phases take ±1/16 of the cycle.
 */
export function getMoonPhase(date: Date): { phase: string; illumination: number; age: number } {
  const t = date.getTime()
  const k = lunationAt(t)
  const start = getTrueNewMoon(k)
  const length = getTrueNewMoon(k + 1) - start
  const frac = (t - start) / length // 0 = new, 0.5 = full
  const illumination = Math.round(50 * (1 - Math.cos(frac * 2 * Math.PI)))
  const phase = MOON_PHASES[Math.floor(((frac + 1 / 16) % 1) * 8)]
  return { phase, illumination, age: Math.round(((t - start) / DAY_MS) * 10) / 10 }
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
// Unified ambient reading — single source of truth for the dashboard block,
// the QIE signal and the Logs context snapshot.
// ─────────────────────────────────────────────────────────────────────────

export interface AmbientReading {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: string
  lunarMonth: number
  lunarDay: number
  isLeapMonth: boolean
  moonPhase: string
  moonIllumination: number
  moonAge: number
  timing: RokuyoTiming
  timingHint: string
}

/**
 * @param wallClock  Date whose local getters give the user's wall clock
 *                   (on the client: `new Date()`; on the server: a
 *                   timeZone-shifted wall-clock Date).
 * @param instant    The true instant for moon phase (defaults to wallClock —
 *                   correct on the client; the server must pass real now).
 */
export function getAmbientReading(wallClock: Date, instant: Date = wallClock): AmbientReading {
  const rokuyo = getRokuyo(wallClock)
  const lunar = getLunarDate(wallClock)
  const moon = getMoonPhase(instant)
  const { timing, hint } = getRokuyoTiming(rokuyo, wallClock.getHours())
  return {
    westernZodiac: getWesternZodiac(wallClock),
    hourlyZodiac: getHourlyZodiac(wallClock),
    rokuyo,
    lunarMonth: lunar.month,
    lunarDay: lunar.day,
    isLeapMonth: lunar.isLeapMonth,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonAge: moon.age,
    timing,
    timingHint: hint,
  }
}

export interface AstroResonance {
  rokuyo: string
  count: number
  share: number // 0–100, % of astro-tagged entries
  total: number
}

/**
 * Personal resonance from the user's own Logs: which rokuyo day they write on
 * most. Reads only the ambient context already snapshotted on each log — no
 * birth data. Returns null below `minEntries` to avoid reading noise.
 */
export function getAstroResonance(
  contexts: Array<{ astroRokuyo?: string | null } | null | undefined>,
  minEntries = 6
): AstroResonance | null {
  const counts: Record<string, number> = {}
  let total = 0
  for (const c of contexts) {
    const r = c?.astroRokuyo
    if (!r) continue
    counts[r] = (counts[r] || 0) + 1
    total += 1
  }
  if (total < minEntries) return null
  const [rokuyo, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  return { rokuyo, count, share: Math.round((count / total) * 100), total }
}
