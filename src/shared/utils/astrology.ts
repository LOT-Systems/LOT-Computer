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
  // Keyed on the local calendar date (2026-12-15 fix) — the old instant-vs-
  // UTC-midnight diff rolled to the next rokuyo early west of UTC.
  return getRokuyoForCalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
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
  // v5 (2026-12-21): measured against the true (Meeus) new moons that
  // bracket the instant instead of a mean 29.53-day cycle from one epoch,
  // which drifted up to ~14h around phase boundaries. Same eight names.
  const { age, length } = getMoonAge(date)
  const f = age / length
  const illumination = Math.round(50 * (1 - Math.cos(f * 2 * Math.PI)))
  let phaseName: string
  if (f < 0.0625) phaseName = 'New Moon'
  else if (f < 0.225) phaseName = 'Waxing Crescent'
  else if (f < 0.275) phaseName = 'First Quarter'
  else if (f < 0.475) phaseName = 'Waxing Gibbous'
  else if (f < 0.525) phaseName = 'Full Moon'
  else if (f < 0.725) phaseName = 'Waning Gibbous'
  else if (f < 0.775) phaseName = 'Last Quarter'
  else if (f < 0.9375) phaseName = 'Waning Crescent'
  else phaseName = 'New Moon'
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
// Ambient reading v2 (2026-12-15) — one canonical, timeZone-aware reading
// shared by the dashboard (client) and getLogContext (server), so the
// Astrology block and every Logs entry agree on the same day/hour.
// ─────────────────────────────────────────────────────────────────────────

export type RokuyoName = typeof ROKUYO[number]

/** Wall-clock fields of an instant as seen in a given IANA timeZone. */
export type WallClock = { year: number; month: number; day: number; hour: number; minute: number }

// Building a formatter is far slower than using one, and history reads need thousands.
// Only valid zones reach the cache, so it stays small.
const wallClockFormats = new Map<string, Intl.DateTimeFormat>()

export function getWallClock(instant: Date, timeZone?: string | null): WallClock {
  if (timeZone) {
    try {
      let fmt = wallClockFormats.get(timeZone)
      if (!fmt) {
        fmt = new Intl.DateTimeFormat('en-US', {
          timeZone,
          year: 'numeric', month: 'numeric', day: 'numeric',
          hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
        })
        wallClockFormats.set(timeZone, fmt)
      }
      const parts = fmt.formatToParts(instant)
      const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
      const wc = { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') % 24, minute: get('minute') }
      if (Object.values(wc).every(Number.isFinite)) return wc
    } catch {
      // invalid timeZone string — fall through to device-local time
    }
  }
  return {
    year: instant.getFullYear(), month: instant.getMonth() + 1, day: instant.getDate(),
    hour: instant.getHours(), minute: instant.getMinutes(),
  }
}

/**
 * Rokuyo keyed on the *calendar date* (not the absolute instant).
 *
 * v5 (2026-12-21): true lunisolar rokuyo. Real rokuyo is defined on the
 * Japanese lunisolar calendar (旧暦): index = (lunar month + lunar day) % 6,
 * so it resets at every new moon. v2–v4 counted a flat 6-day cycle from
 * 2000-01-01, which drifts away from printed Japanese calendars after the
 * first month boundary. The lunar date comes from getLunarDate() below
 * (Meeus true new moons + solar terms, evaluated in JST like printed
 * calendars). The flat cycle is kept as getFlatRokuyoForCalendarDate().
 */
export function getRokuyoForCalendarDate(year: number, month: number, day: number): RokuyoName {
  const key = civilDayNumber(year, month, day)
  const hit = rokuyoCache.get(key)
  if (hit) return hit
  const lunar = getLunarDate(year, month, day)
  const rokuyo = ROKUYO_BY_MOD[(lunar.month + lunar.day) % 6]
  if (rokuyoCache.size > 2000) rokuyoCache.clear()
  rokuyoCache.set(key, rokuyo)
  return rokuyo
}

/** Legacy v2–v4 flat 6-day cycle (2000-01-01 = Sensho). Kept for comparing old log stamps. */
export function getFlatRokuyoForCalendarDate(year: number, month: number, day: number): RokuyoName {
  const days = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(2000, 0, 1)) / 86400000)
  return ROKUYO[((days % 6) + 6) % 6]
}

// (lunar month + lunar day) % 6 → rokuyo. Lunar 1/1 is always Sensho.
const ROKUYO_BY_MOD: readonly RokuyoName[] = ['Taian', 'Shakku', 'Sensho', 'Tomobiki', 'Senpu', 'Butsumetsu']
// Rokuyo is a pure function of the civil date, so memoize (bounded) to keep
// the forecast walk and Logs back-reads cheap.
const rokuyoCache = new Map<number, RokuyoName>()

export type RokuyoWindow = 'favored' | 'neutral' | 'caution'

/**
 * Traditional time-of-day guidance per rokuyo, applied to the current hour.
 *  Sensho  — morning favored (before noon)
 *  Senpu   — afternoon favored (from noon)
 *  Shakku  — only the hour around noon (11–13) is favored, rest caution
 *  Taian   — favored all day
 *  Tomobiki — favored except the noon hour (11–13)
 *  Butsumetsu — caution all day
 */
export function getRokuyoWindow(rokuyo: string, hour: number): { window: RokuyoWindow; hint: string } {
  const noon = hour >= 11 && hour < 13
  switch (rokuyo) {
    case 'Taian': return { window: 'favored', hint: 'Auspicious all day' }
    case 'Sensho': return hour < 12
      ? { window: 'favored', hint: 'Morning favored — act early' }
      : { window: 'neutral', hint: 'Morning was favored' }
    case 'Senpu': return hour >= 12
      ? { window: 'favored', hint: 'Afternoon favored — now' }
      : { window: 'neutral', hint: 'Afternoon favored — wait' }
    case 'Tomobiki': return noon
      ? { window: 'caution', hint: 'Noon hour unsettled' }
      : { window: 'favored', hint: 'Good for shared plans' }
    case 'Shakku': return noon
      ? { window: 'favored', hint: 'Noon hour clear' }
      : { window: 'caution', hint: 'Move with care' }
    case 'Butsumetsu': return { window: 'caution', hint: 'Rest, reflect, close loops' }
    default: return { window: 'neutral', hint: '' }
  }
}

export type AmbientReading = {
  westernZodiac: string
  hourlyZodiac: string
  rokuyo: RokuyoName
  rokuyoWindow: RokuyoWindow
  rokuyoHint: string
  moonPhase: string
  moonIllumination: number
  /** YYYY-MM-DD in the reading's timeZone — the day key widgets sync on */
  dayKey: string
  timeZone: string | null
  /** v5: lunisolar (旧暦) date for dayKey, e.g. "11/13" — the date rokuyo derives from */
  lunarDate: string
  lunarMonth: number
  lunarDay: number
}

/**
 * The canonical ambient reading. Moon phase uses the true instant (it is a
 * global astronomical quantity); everything calendar/hour-based uses the
 * wall clock in `timeZone` (user's saved profile timeZone when known).
 */
export function getAmbientReading(instant: Date = new Date(), timeZone?: string | null): AmbientReading {
  const wc = getWallClock(instant, timeZone)
  const wall = new Date(wc.year, wc.month - 1, wc.day, wc.hour, wc.minute)
  const moon = getMoonPhase(instant)
  const rokuyo = getRokuyoForCalendarDate(wc.year, wc.month, wc.day)
  const { window, hint } = getRokuyoWindow(rokuyo, wc.hour)
  const lunar = getLunarDate(wc.year, wc.month, wc.day)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    westernZodiac: getSunSign(instant),
    hourlyZodiac: getHourlyZodiac(wall),
    rokuyo,
    rokuyoWindow: window,
    rokuyoHint: hint,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    dayKey: `${wc.year}-${pad(wc.month)}-${pad(wc.day)}`,
    timeZone: timeZone || null,
    lunarDate: formatLunarDate(lunar),
    lunarMonth: lunar.month,
    lunarDay: lunar.day,
  }
}

/**
 * v5 (2026-12-21): the rokuyo a log stamp *should* carry under the
 * lunisolar model. v2–v4 stamps (no astroRokuyoModel) used the flat 6-day
 * cycle; when they carry an astroDayKey the true rokuyo is re-derived from
 * it, so personal affinity is not split across two calendars. v6: v1 stamps
 * have no astroDayKey but do carry context.date (local time), so they are
 * re-derived too. A stamp with no date at all keeps what it recorded.
 */
export function rokuyoOfStamp(c: Record<string, any>): string {
  if (c.astroRokuyoModel === 'lunisolar') return c.astroRokuyo
  const p = parseDayKey(stampDayKey(c) || '')
  return p ? getRokuyoForCalendarDate(p.y, p.m, p.d) : c.astroRokuyo
}

export type AstroLogAffinity = {
  /** rokuyo with the most of the user's log entries (null if too few) */
  topRokuyo: string | null
  topRokuyoShare: number // 0-100
  /** moon phase with the most entries */
  topMoonPhase: string | null
  /** entries in the sample that carry an astrology snapshot */
  sampled: number
  /** entries logged under the *current* rokuyo */
  todayRokuyoCount: number
}

/**
 * Personal rhythm from Logs — reads the astro* fields that getLogContext()
 * snapshots onto every entry and finds which ambient conditions this user
 * actually writes/acts under. Pure; needs >= minSample tagged entries.
 */
export function getAstroLogAffinity(
  logs: AstroLogEntry[],
  currentRokuyo?: string,
  minSample = 6
): AstroLogAffinity {
  const rok: Record<string, number> = {}
  const moon: Record<string, number> = {}
  let sampled = 0
  for (const l of logs) {
    const c = l?.context
    if (!c?.astroRokuyo || !isPersonalEntry(l)) continue
    sampled++
    const r = rokuyoOfStamp(c)
    rok[r] = (rok[r] || 0) + 1
    if (c.astroMoonPhase) moon[c.astroMoonPhase] = (moon[c.astroMoonPhase] || 0) + 1
  }
  const top = (m: Record<string, number>) =>
    Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
  const tr = top(rok)
  const tm = top(moon)
  const enough = sampled >= minSample
  return {
    topRokuyo: enough && tr ? tr[0] : null,
    topRokuyoShare: enough && tr ? Math.round((tr[1] / sampled) * 100) : 0,
    topMoonPhase: enough && tm ? tm[0] : null,
    sampled,
    todayRokuyoCount: currentRokuyo ? rok[currentRokuyo] || 0 : 0,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v3 (2026-12-16) — rokuyo forecast + Lunar Echo from Logs.
// Still ambient-only: forecasts walk the calendar cycle, echoes read back
// the astro* stamps getLogContext() writes on each entry. No birth data.
// ─────────────────────────────────────────────────────────────────────────

/** Parse a YYYY-MM-DD dayKey into calendar parts (null if malformed). */
function parseDayKey(dayKey: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey || '')
  if (!m) return null
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) }
}

/**
 * Days from `dayKey` until the next calendar day carrying `target` rokuyo.
 * 0 = today is that rokuyo. Returns null for an unknown rokuyo / bad key.
 * v5: rokuyo resets at each lunar month, so a target can be skipped at the
 * boundary. The walk covers 14 days, which always finds it.
 */
export function getDaysUntilRokuyo(dayKey: string, target: string): number | null {
  const p = parseDayKey(dayKey)
  if (!p || !(ROKUYO as readonly string[]).includes(target)) return null
  for (let i = 0; i < 14; i++) {
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + i))
    if (getRokuyoForCalendarDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()) === target) return i
  }
  return null
}

/** Next `count` days of rokuyo starting tomorrow — a small forecast strip. */
export function getRokuyoForecast(dayKey: string, count = 6): Array<{ dayKey: string; rokuyo: RokuyoName }> {
  const p = parseDayKey(dayKey)
  if (!p) return []
  const pad = (n: number) => String(n).padStart(2, '0')
  const out: Array<{ dayKey: string; rokuyo: RokuyoName }> = []
  for (let i = 1; i <= count; i++) {
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + i))
    const y = dt.getUTCFullYear(), mo = dt.getUTCMonth() + 1, d = dt.getUTCDate()
    out.push({ dayKey: `${y}-${pad(mo)}-${pad(d)}`, rokuyo: getRokuyoForCalendarDate(y, mo, d) })
  }
  return out
}

export type LunarEcho = {
  /** entries logged under this moon phase in earlier moons (v13: not the current one) */
  phaseCount: number
  /** most recent dayKey in an earlier moon that carried this phase (null if none) */
  lastPhaseDayKey: string | null
  /** v14: the newest entry of that day under that phase, to open in Logs */
  lastPhaseLogId: string | null
  /** entries already logged today (by astroDayKey) */
  todayCount: number
  /** of today's entries, how many fell in a favored rokuyo window */
  todayFavoredCount: number
}

/**
 * Lunar Echo — the Logs → Astrology read-back. Looks at the astro* stamp on
 * each entry to answer "when did I last write under this moon?" and "what
 * have I logged today under this reading?". Pure. Only the user's own
 * entries count (v6). v1 logs are dated by context.date.
 * v13 (2026-12-30): a phase lasts up to a week, so "last Waning Gibbous" used
 * to be yesterday's entry. Days in the current run of the phase are skipped.
 */
export function getLunarEcho(
  logs: AstroLogEntry[],
  reading: Pick<AmbientReading, 'moonPhase' | 'dayKey'>
): LunarEcho {
  let phaseCount = 0
  let lastPhaseDayKey: string | null = null
  let last: AstroLogEntry | null = null
  let todayCount = 0
  let todayFavoredCount = 0
  for (const l of logs) {
    const c = l?.context
    if (!c || !isPersonalEntry(l)) continue
    const entryDay = stampDayKey(c)
    const isToday = entryDay === reading.dayKey
    if (isToday) {
      todayCount++
      if (c.astroRokuyoWindow === 'favored') todayFavoredCount++
      continue
    }
    if (c.astroMoonPhase && c.astroMoonPhase === reading.moonPhase) {
      if (entryDay && isSamePhaseRun(entryDay, reading.dayKey)) continue
      phaseCount++
      // dayKeys are YYYY-MM-DD, so string comparison is chronological
      if (!entryDay || entryDay > reading.dayKey) continue
      if (!lastPhaseDayKey || entryDay > lastPhaseDayKey ||
        (entryDay === lastPhaseDayKey && new Date(l.createdAt || 0) > new Date(last?.createdAt || 0))) {
        lastPhaseDayKey = entryDay
        last = l
      }
    }
  }
  return { phaseCount, lastPhaseDayKey, lastPhaseLogId: last?.id ?? null, todayCount, todayFavoredCount }
}

/**
 * Two days that carry the same phase name belong to the same run of it when
 * they are under half a lunar month apart: a run lasts about a week at most
 * and the next one starts about three weeks after it ends.
 */
function isSamePhaseRun(a: string, b: string): boolean {
  const p = parseDayKey(a), q = parseDayKey(b)
  if (!p || !q) return false
  return Math.abs(civilDayNumber(p.y, p.m, p.d) - civilDayNumber(q.y, q.m, q.d)) < 14
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v4 (2026-12-17): lunar countdown + Lunar Mood from Logs.
// The countdown is ambient (global moon instant). The mood profile reads
// back emotional_checkin entries by the astroMoonPhase stamped on them.
// Still no birth data. Nothing here is a natal chart.
// ─────────────────────────────────────────────────────────────────────────

export type LunarCountdown = {
  /** days since the last new moon (0 to 29.5), one decimal */
  moonAgeDays: number
  /** true from new moon to full moon */
  waxing: boolean
  /** the nearer of the two lunar thresholds */
  nextEvent: 'Full Moon' | 'New Moon'
  /** whole days until nextEvent (0 = within the next 24h) */
  daysToEvent: number
  /** v6: calendar days until nextEvent in the reader's timeZone (0 = today's date) */
  calendarDaysToEvent: number
}

/**
 * Where we are in the lunar month and how far the next threshold is.
 * v5 (2026-12-21): uses the true new and full moon instants (Meeus), the
 * same lunation getMoonPhase() measures against, so "full today" is no
 * longer up to ~14h off.
 * v6 (2026-12-22): calendarDaysToEvent counts dates in `timeZone`. "Today"
 * used to mean "within 24h", so the evening before a full moon said "full today".
 */
export function getLunarCountdown(instant: Date = new Date(), timeZone?: string | null): LunarCountdown {
  const jd = toJD(instant.getTime())
  const k = lunationAtOrBefore(jd)
  const newJD = truePhaseJD(k, false)
  const fullJD = truePhaseJD(k, true)
  const nextNewJD = truePhaseJD(k + 1, false)
  const waxing = jd < fullJD
  const toFull = waxing ? fullJD - jd : truePhaseJD(k + 1, true) - jd
  const toNew = nextNewJD - jd
  const nextEvent: LunarCountdown['nextEvent'] = toFull <= toNew ? 'Full Moon' : 'New Moon'
  const eventInstant = new Date(instant.getTime() + Math.min(toFull, toNew) * DAY_MS)
  return {
    moonAgeDays: Math.round((jd - newJD) * 10) / 10,
    waxing,
    nextEvent,
    daysToEvent: Math.floor(Math.min(toFull, toNew)),
    calendarDaysToEvent: dayNumberIn(eventInstant, timeZone) - dayNumberIn(instant, timeZone),
  }
}

/** Short label for the dashboard: "full in 3d", "new tomorrow", "full today". */
export function formatLunarCountdown(c: LunarCountdown): string {
  const ev = c.nextEvent === 'Full Moon' ? 'full' : 'new'
  const d = c.calendarDaysToEvent
  if (d <= 0) return `${ev} today`
  if (d === 1) return `${ev} tomorrow`
  return `${ev} in ${d}d`
}

/** Same split the QIE emotional score uses (intentionEngine computeUserIndex). */
export const POSITIVE_EMOTIONAL_STATES: readonly string[] = [
  'calm', 'peaceful', 'energized', 'hopeful', 'grateful', 'content', 'excited', 'fulfilled',
]

export type LunarMoodProfile = {
  /** emotional check-ins logged under the current moon phase */
  phaseCheckins: number
  /** most frequent state under this phase (null below minSample) */
  phaseTopState: string | null
  /** 0 to 100, share of positive states under this phase (null below minSample) */
  phasePositiveShare: number | null
  /** 0 to 100, share of positive states across every phase-stamped check-in */
  overallPositiveShare: number | null
  /** phase share minus overall share, in points (null below minSample) */
  delta: number | null
  /** all check-ins that carry a moon phase stamp */
  sampled: number
}

/**
 * Lunar Mood: how this user has felt under the current moon phase, read
 * from emotional_checkin entries (metadata.emotionalState) and the
 * astroMoonPhase that getLogContext() stamped on them. Pure. Ignores any
 * entry that has no stamp or no state.
 */
export function getLunarMoodProfile(
  logs: Array<{ event?: string; metadata?: Record<string, any> | null; context?: Record<string, any> | null }>,
  moonPhase: string,
  minSample = 3
): LunarMoodProfile {
  let sampled = 0
  let positive = 0
  let phaseCheckins = 0
  let phasePositive = 0
  const counts: Record<string, number> = {}
  for (const l of logs) {
    if (l?.event !== 'emotional_checkin') continue
    const state = typeof l.metadata?.emotionalState === 'string' ? l.metadata.emotionalState.toLowerCase() : ''
    const phase = l.context?.astroMoonPhase
    if (!state || !phase) continue
    const isPos = POSITIVE_EMOTIONAL_STATES.includes(state)
    sampled++
    if (isPos) positive++
    if (phase === moonPhase) {
      phaseCheckins++
      if (isPos) phasePositive++
      counts[state] = (counts[state] || 0) + 1
    }
  }
  const enough = phaseCheckins >= minSample
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
  const phaseShare = enough ? Math.round((phasePositive / phaseCheckins) * 100) : null
  const overallShare = sampled > 0 ? Math.round((positive / sampled) * 100) : null
  return {
    phaseCheckins,
    phaseTopState: enough && top ? top[0] : null,
    phasePositiveShare: phaseShare,
    overallPositiveShare: overallShare,
    delta: phaseShare !== null && overallShare !== null ? phaseShare - overallShare : null,
    sampled,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v5 (2026-12-21): "True Sky". Isomorphic astronomical core
// (Meeus ch. 25 + 49, dependency-free) behind the moon phase, the lunar
// countdown and the lunisolar (旧暦) calendar that real rokuyo is defined on.
// Plus Lunation Journey: how many lunar months the user has logged across.
// Still ambient only. No birth data, nothing here is a natal chart.
// ─────────────────────────────────────────────────────────────────────────

const DEG = Math.PI / 180
const DAY_MS = 86400000
const JD_UNIX_EPOCH = 2440587.5
const JST_OFFSET_DAYS = 9 / 24
// ΔT (TT − UT) is about 69s in the 2020s; Meeus returns TT.
const DELTA_T_DAYS = 69 / 86400

const toJD = (ms: number) => ms / DAY_MS + JD_UNIX_EPOCH
const norm360 = (x: number) => ((x % 360) + 360) % 360

/**
 * Julian Day (UT) of the true new moon (full = false) or full moon
 * (full = true) of lunation k. k = 0 is the 2000-01-06 new moon. Meeus ch. 49,
 * periodic terms only (the planetary terms are under a minute).
 */
function truePhaseJD(k: number, full: boolean): number {
  const kk = full ? k + 0.5 : k
  const T = kk / 1236.85
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T
  let jde = 2451550.09766 + 29.530588861 * kk + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4
  const E = 1 - 0.002516 * T - 0.0000074 * T2
  const M = (2.5534 + 29.1053567 * kk - 0.0000014 * T2 - 0.00000011 * T3) * DEG
  const Mp = (201.5643 + 385.81693528 * kk + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * DEG
  const F = (160.7108 + 390.67050284 * kk - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * DEG
  const O = (124.7746 - 1.56375588 * kk + 0.0020672 * T2 + 0.00000215 * T3) * DEG
  const sin = Math.sin
  // The first 15 coefficients differ between new and full moon.
  const c = full
    ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209, -0.00111, -0.00057, 0.00056, -0.00042, 0.00042, 0.00038, -0.00024, -0.00017]
    : [-0.40720, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208, -0.00111, -0.00057, 0.00056, -0.00042, 0.00042, 0.00038, -0.00024, -0.00017]
  jde +=
    c[0] * sin(Mp) + c[1] * E * sin(M) + c[2] * sin(2 * Mp) + c[3] * sin(2 * F) +
    c[4] * E * sin(Mp - M) + c[5] * E * sin(Mp + M) + c[6] * E * E * sin(2 * M) +
    c[7] * sin(Mp - 2 * F) + c[8] * sin(Mp + 2 * F) + c[9] * E * sin(2 * Mp + M) +
    c[10] * sin(3 * Mp) + c[11] * E * sin(M + 2 * F) + c[12] * E * sin(M - 2 * F) +
    c[13] * E * sin(2 * Mp - M) + c[14] * sin(O) -
    0.00007 * sin(Mp + 2 * M) + 0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) +
    0.00003 * sin(Mp + M - 2 * F) + 0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) +
    0.00003 * sin(Mp - M + 2 * F) - 0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) +
    0.00002 * sin(4 * Mp)
  return jde - DELTA_T_DAYS
}

/** Apparent solar longitude in degrees at Julian Day (UT). Meeus ch. 25, low precision. */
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
  while (truePhaseJD(k + 1, false) <= jd) k++
  while (truePhaseJD(k, false) > jd) k--
  return k
}

/** JST civil day number (whole days since 1970-01-01 JST) for a JD. */
const jstDayNumber = (jd: number) => Math.floor(jd - JD_UNIX_EPOCH + JST_OFFSET_DAYS)
/** JD of 00:00 JST on a JST civil day number. */
const jstMidnightJD = (dayNum: number) => dayNum + JD_UNIX_EPOCH - JST_OFFSET_DAYS
/** Days since epoch for a civil Y-M-D (calendar arithmetic only, zone-free). */
const civilDayNumber = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY_MS)

/** Lunation k that contains the civil date (new moons dated in JST, as printed calendars do). */
function lunationForCivilDay(dayNum: number): number {
  return lunationAtOrBefore(jstMidnightJD(dayNum + 1) - 1e-9)
}

/** Month number (1–12) of the lunation starting on JST day `startDay`, or null for a leap month. */
function lunarMonthNumber(startDay: number, nextStartDay: number): number | null {
  const s0 = Math.floor(solarLongitude(jstMidnightJD(startDay)) / 30)
  const s1 = Math.floor(solarLongitude(jstMidnightJD(nextStartDay)) / 30)
  if (s0 === s1) return null // no principal term (中気) inside → leap month
  const crossed = (s0 + 1) % 12 // principal term crossed at crossed*30°
  // 330° (雨水) → month 1, 0° (春分) → 2, … 270° (冬至) → 11
  return ((crossed + 1) % 12) + 1
}

export type LunarDate = { month: number; day: number; isLeapMonth: boolean }

/**
 * Japanese lunisolar (旧暦, Tenpō rule) date for a civil Y-M-D. Rare edge
 * cases (a new moon or solar term within minutes of JST midnight) can
 * differ from printed calendars by a day.
 */
export function getLunarDate(year: number, month: number, day: number): LunarDate {
  const dayNum = civilDayNumber(year, month, day)
  const k = lunationForCivilDay(dayNum)
  const startDay = jstDayNumber(truePhaseJD(k, false))
  const nextStartDay = jstDayNumber(truePhaseJD(k + 1, false))
  let monthNum = lunarMonthNumber(startDay, nextStartDay)
  let isLeapMonth = false
  if (monthNum === null) {
    isLeapMonth = true
    monthNum = lunarMonthNumber(jstDayNumber(truePhaseJD(k - 1, false)), startDay) ?? 1
  }
  return { month: monthNum, day: dayNum - startDay + 1, isLeapMonth }
}

/** "11/13", or "leap 4/2" in a leap month. */
export function formatLunarDate(l: LunarDate): string {
  return `${l.isLeapMonth ? 'leap ' : ''}${l.month}/${l.day}`
}

/** Moon age in days since the last true new moon, plus that lunation's length. */
export function getMoonAge(date: Date): { age: number; length: number } {
  const jd = toJD(date.getTime())
  const k = lunationAtOrBefore(jd)
  const start = truePhaseJD(k, false)
  return { age: jd - start, length: truePhaseJD(k + 1, false) - start }
}

/** Lunar date for the reading's dayKey ("YYYY-MM-DD"), or null if malformed. */
export function getLunarDateForDayKey(dayKey: string): LunarDate | null {
  const p = parseDayKey(dayKey)
  return p ? getLunarDate(p.y, p.m, p.d) : null
}

export type LunationJourney = {
  /** distinct lunar months (new moon to new moon) that hold at least one entry */
  lunationsLogged: number
  /** entries in the current lunar month */
  thisMoonEntries: number
  /** entries in the previous lunar month */
  lastMoonEntries: number
  /** consecutive lunar months with entries, ending at the current or previous one */
  moonStreak: number
}

/**
 * Lunation Journey: the user's Logs counted by lunar month. Each entry is
 * dated by its stamp (astroDayKey, or context.date before v2), falling back to
 * the createdAt date. Pure. Counts only the user's own entries (v6): the empty
 * draft note /api/logs keeps on top used to count as "1 this moon" forever.
 * Covers whatever the caller loaded; /api/logs returns the latest 500 rows.
 */
export function getLunationJourney(
  logs: AstroLogEntry[],
  todayKey: string
): LunationJourney {
  const today = parseDayKey(todayKey)
  const empty = { lunationsLogged: 0, thisMoonEntries: 0, lastMoonEntries: 0, moonStreak: 0 }
  if (!today) return empty
  const kNow = lunationForCivilDay(civilDayNumber(today.y, today.m, today.d))
  const byDay = new Map<string, number>()
  const perLunation = new Map<number, number>()
  for (const l of logs) {
    if (!isPersonalEntry(l)) continue
    let key = stampDayKey(l?.context)
    if (!key && l?.createdAt) {
      const d = new Date(l.createdAt as any)
      if (!isNaN(d.getTime())) key = d.toISOString().slice(0, 10)
    }
    const p = key ? parseDayKey(key) : null
    if (!p || !key) continue
    let k = byDay.get(key)
    if (k === undefined) {
      k = lunationForCivilDay(civilDayNumber(p.y, p.m, p.d))
      byDay.set(key, k)
    }
    if (k > kNow) continue
    perLunation.set(k, (perLunation.get(k) || 0) + 1)
  }
  let streak = 0
  let k = perLunation.has(kNow) ? kNow : kNow - 1
  while (perLunation.has(k)) { streak++; k-- }
  return {
    lunationsLogged: perLunation.size,
    thisMoonEntries: perLunation.get(kNow) || 0,
    lastMoonEntries: perLunation.get(kNow - 1) || 0,
    moonStreak: streak,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v6 (2026-12-22): "Own Hand". Every Logs-derived number
// counts only what the user did, not what the system logged about them.
// Adds the true Sun sign, the personal zodiac hour, and one shared label for
// Logs entries. Still ambient only. No birth data.
// ─────────────────────────────────────────────────────────────────────────

/** The parts of a Log the astrology readers look at. */
export type AstroLogEntry = {
  id?: string | null
  event?: string | null
  text?: string | null
  createdAt?: string | Date | null
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

/**
 * Events a person creates by hand. Everything else in /api/logs (snapshots,
 * job output, badges, logins) runs on the system's schedule, so counting it
 * would report the cron's rhythm as the user's.
 */
export const PERSONAL_EVENTS: ReadonlySet<string> = new Set([
  'note', 'answer', 'chat_message', 'emotional_checkin', 'weekly_summary_response',
  'calendar_entry', 'qi_rfi', 'assembly_directive', 'prayer_scripture', 'goal_set',
  'medical_record', 'self_care_complete', 'self_care_completed', 'plan_set', 'intention',
])

/** True for an entry the user made. The empty draft note does not count. */
export function isPersonalEntry(l: AstroLogEntry | null | undefined): boolean {
  if (!l) return false
  if (!l.event) return true // bare { context } objects: caller already filtered
  if (l.event === 'note' && !(l.text || '').trim()) return false
  return PERSONAL_EVENTS.has(l.event)
}

/** Local day of a log stamp: astroDayKey (v2+), else the date part of context.date (v1). */
export function stampDayKey(c: Record<string, any> | null | undefined): string | null {
  if (typeof c?.astroDayKey === 'string') return c.astroDayKey
  const d = typeof c?.date === 'string' ? c.date.slice(0, 10) : ''
  return parseDayKey(d) ? d : null
}

/** Civil day number of an instant as seen in `timeZone` (device-local when null). */
function dayNumberIn(instant: Date, timeZone?: string | null): number {
  const wc = getWallClock(instant, timeZone)
  return civilDayNumber(wc.year, wc.month, wc.day)
}

/**
 * Sun sign from the true solar longitude (30° per sign, Aries at 0°), so it
 * turns at the actual ingress instead of a fixed date. Good to about 15 min.
 * getWesternZodiac() keeps the old date table for callers with only a date.
 */
export function getSunSign(instant: Date): string {
  const i = Math.floor(solarLongitude(toJD(instant.getTime())) / 30) % 12
  return WESTERN_ZODIAC[(i + 3) % 12].sign // table starts at Capricorn (270°)
}

/** Clock range each hour animal governs. */
const ZODIAC_HOUR_RANGE: Record<string, string> = {
  Rat: '23–1', Ox: '1–3', Tiger: '3–5', Rabbit: '5–7', Dragon: '7–9', Snake: '9–11',
  Horse: '11–13', Goat: '13–15', Monkey: '15–17', Rooster: '17–19', Dog: '19–21', Pig: '21–23',
}

export type HourAffinity = {
  /** the two-hour animal the user logs under most (null below minSample) */
  topHour: string | null
  /** "9–11" for topHour */
  topHourRange: string | null
  /** 0 to 100, share of the user's stamped entries in that hour */
  topHourShare: number
  sampled: number
}

/**
 * Personal zodiac hour from the astroHourlyZodiac stamp on the user's own
 * entries. The stamp is taken when a note is first saved; createdAt is when
 * the empty draft was opened, so it is not used as a fallback.
 */
export function getHourAffinity(logs: AstroLogEntry[], minSample = 6): HourAffinity {
  const counts: Record<string, number> = {}
  let sampled = 0
  for (const l of logs) {
    const h = l?.context?.astroHourlyZodiac
    if (!h || !isPersonalEntry(l)) continue
    sampled++
    counts[h] = (counts[h] || 0) + 1
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
  if (!top || sampled < minSample) return { topHour: null, topHourRange: null, topHourShare: 0, sampled }
  return {
    topHour: top[0],
    topHourRange: ZODIAC_HOUR_RANGE[top[0]] || null,
    topHourShare: Math.round((top[1] / sampled) * 100),
    sampled,
  }
}

/** One-line sky for a Logs entry: "Taian · Snake hr · Waxing Gibbous". Empty when it cannot be known. */
export function formatLogSky(c: Record<string, any> | null | undefined): string {
  const sky = restoreSky(c)
  if (!sky?.astroRokuyo) return ''
  return [rokuyoOfStamp(sky), sky.astroHourlyZodiac && `${sky.astroHourlyZodiac} hr`, sky.astroMoonPhase]
    .filter(Boolean).join(' · ')
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v7 (2026-12-23): "Whole Memory". One rhythm object built
// from any set of entries. The server builds it from the user's full history
// (GET /api/astrology/rhythm); the dashboard builds the same object from the
// 500 rows it has loaded when the server's answer is missing or out of date.
// ─────────────────────────────────────────────────────────────────────────

export type AstroRhythm = {
  /** the reading this was computed for; see rhythmMatches() */
  dayKey: string
  rokuyo: string
  moonPhase: string
  affinity: AstroLogAffinity
  echo: LunarEcho
  mood: LunarMoodProfile
  journey: LunationJourney
  hour: HourAffinity
  /** false when older entries exist that were not counted */
  complete: boolean
}

export function buildAstroRhythm(
  entries: AstroLogEntry[],
  reading: Pick<AmbientReading, 'dayKey' | 'rokuyo' | 'moonPhase'>,
  complete: boolean
): AstroRhythm {
  // v8: entries older than the stamp get their sky from the time they saved
  const logs = entries.map(l => (isPersonalEntry(l) ? { ...l, context: restoreSky(l.context) } : l))
  return {
    dayKey: reading.dayKey,
    rokuyo: reading.rokuyo,
    moonPhase: reading.moonPhase,
    affinity: getAstroLogAffinity(logs, reading.rokuyo),
    echo: getLunarEcho(logs, reading),
    mood: getLunarMoodProfile(logs as Parameters<typeof getLunarMoodProfile>[0], reading.moonPhase),
    journey: getLunationJourney(logs, reading.dayKey),
    hour: getHourAffinity(logs),
    complete,
  }
}

/** True when a rhythm was computed for this same day and moon phase. */
export function rhythmMatches(
  r: AstroRhythm | null | undefined,
  reading: Pick<AmbientReading, 'dayKey' | 'moonPhase'>
): r is AstroRhythm {
  return !!r && r.dayKey === reading.dayKey && r.moonPhase === reading.moonPhase
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v8 (2026-12-24): "Restored Sky". Entries saved before the
// astro* stamps existed (July 2026) still carry context.date and
// context.timeZone, written at save time. The sky follows from those, so it
// is worked out on read. Nothing is written back to the database.
// ─────────────────────────────────────────────────────────────────────────

/**
 * Instant of a "YYYY-MM-DD HH:mm:ss" wall-clock time in `timeZone`, or null if
 * either is unusable. In the repeated hour of a clock change it may be an hour off.
 */
export function instantFromLocal(date: unknown, timeZone: unknown): Date | null {
  if (typeof date !== 'string' || typeof timeZone !== 'string' || !timeZone) return null
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(date)
  if (!m) return null
  const [y, mo, d, h, mi] = m.slice(1).map(Number)
  const wall = Date.UTC(y, mo - 1, d, h, mi)
  let t = wall
  for (let i = 0; i < 3; i++) {
    const wc = getWallClock(new Date(t), timeZone)
    if (!wallClockFormats.has(timeZone)) return null // unknown zone, read as device time
    const diff = wall - Date.UTC(wc.year, wc.month - 1, wc.day, wc.hour, wc.minute)
    if (!diff) return new Date(t)
    t += diff
  }
  return null // no such local time
}

/**
 * The context with its sky filled in. Stamped contexts come back unchanged,
 * and so do those without a saved local time and zone: createdAt is not used,
 * because for a note it is when the draft was opened.
 */
export function restoreSky<T extends Record<string, any> | null | undefined>(c: T): T {
  if (!c || c.astroRokuyo) return c
  const at = instantFromLocal(c.date, c.timeZone)
  if (!at) return c
  const r = getAmbientReading(at, c.timeZone)
  if (r.dayKey !== c.date.slice(0, 10)) return c // impossible date such as Feb 30
  return {
    ...c,
    astroRokuyo: r.rokuyo,
    astroRokuyoModel: 'lunisolar',
    astroRokuyoWindow: r.rokuyoWindow,
    astroMoonPhase: r.moonPhase,
    astroMoonIllumination: r.moonIllumination,
    astroHourlyZodiac: r.hourlyZodiac,
    astroWesternZodiac: r.westernZodiac,
    astroDayKey: r.dayKey,
    astroLunarDate: r.lunarDate,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v10 (2026-12-27): "One Clock". The reading and the lunar
// countdown taken at the same instant, for the client hook useAmbientSky().
// ─────────────────────────────────────────────────────────────────────────

export type AmbientSky = { reading: AmbientReading; countdown: LunarCountdown }

export function getAmbientSky(instant: Date = new Date(), timeZone?: string | null): AmbientSky {
  return { reading: getAmbientReading(instant, timeZone), countdown: getLunarCountdown(instant, timeZone) }
}

/** True when nothing shown would differ. Moon age is left out: it moves every 2.4 hours. */
export function isSameSky(a: AmbientSky, b: AmbientSky): boolean {
  return (
    (Object.keys(a.reading) as (keyof AmbientReading)[]).every(k => a.reading[k] === b.reading[k]) &&
    a.countdown.nextEvent === b.countdown.nextEvent &&
    a.countdown.daysToEvent === b.countdown.daysToEvent &&
    a.countdown.calendarDaysToEvent === b.countdown.calendarDaysToEvent
  )
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v15 (2027-01-01): "Signal Sky". The daily astrology signal
// in words, for the Signal Bus widget. The zodiac hour is left out: the
// signal is recorded once a day, so its hour is over by the time it is read.
// ─────────────────────────────────────────────────────────────────────────

/** "Taian, Full Moon 99%, your day", or null when the signal carries no reading. */
export function describeAmbientSignal(metadata?: Record<string, any> | null): string | null {
  const { rokuyo, moonPhase, moonIllumination, personalMatch } = metadata ?? {}
  if (!rokuyo || !moonPhase) return null
  const moon = typeof moonIllumination === 'number' ? `${moonPhase} ${moonIllumination}%` : moonPhase
  return [rokuyo, moon, personalMatch ? 'your day' : null].filter(Boolean).join(', ')
}

// ─────────────────────────────────────────────────────────────────────────
// Ambient reading v16 (2027-01-02): "New City". The daily signal follows a
// change of time zone, so the patterns built on it use the hour shown.
// ─────────────────────────────────────────────────────────────────────────

/**
 * Whether today's signal still has to be recorded: none for this day yet, or
 * the one on the bus was read in another time zone.
 */
export function needsAmbientSignal(
  reading: Pick<AmbientReading, 'dayKey' | 'timeZone'>,
  recordedDayKey: string | null,
  latest: Record<string, any> | null
): boolean {
  if (recordedDayKey !== reading.dayKey) return true
  // Signals from before v2 carry no zone: nothing to compare
  return !!latest && latest.timeZone !== undefined && latest.timeZone !== reading.timeZone
}
