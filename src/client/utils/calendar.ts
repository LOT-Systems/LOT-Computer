/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, framework-free logic for the Calendar widget.
 *
 * The Log is the single source of truth (append-only):
 *   calendar_entry  — an entry was scheduled           { date, time?, text, entryType }
 *   calendar_status — an entry changed state           { refId, status: 'done' | 'cancelled' }
 *   calendar_alert  — an alert fired for an entry      { refId, phase, precedence, ... }
 *
 * Everything below folds those events into the current state and decides
 * which alerts are due. No I/O and no `Date.now()` calls without an
 * injected `now`, so it can be verified deterministically.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'scheduled' | 'done' | 'cancelled'

/** Military message precedence, highest first. */
export type Precedence = 'FLASH' | 'IMMEDIATE' | 'PRIORITY' | 'ROUTINE'

/** Alert phases: T-15 (15 min warning), T-0 (event time), DAY (all-day brief). */
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local, 24h) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type CalendarAlert = {
  key: string // `${entryId}:${phase}` — stable dedup key
  entryId: string
  phase: AlertPhase
  precedence: Precedence
  at: number // epoch ms the alert became due
  entry: CalendarEntry
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']
export const WARNING_LEAD_MS = 15 * 60 * 1000
/** A timed alert is still shown if the app opens this long after it became due. */
export const TIMED_GRACE_MS = 30 * 60 * 1000

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function isValidTime(s: unknown): s is string {
  return typeof s === 'string' && TIME_RE.test(s)
}

function toIso(v: string | Date): string {
  return typeof v === 'string' ? v : v.toISOString()
}

/**
 * Fold calendar logs into entries. Later status events win, regardless of
 * the order logs arrive in (API returns newest first).
 */
export function buildEntries(logs: LogLike[]): CalendarEntry[] {
  const entries = new Map<string, CalendarEntry>()
  const statuses: { refId: string; status: EntryStatus; at: string }[] = []

  for (const log of logs) {
    const m = log.metadata || {}
    if (log.event === 'calendar_entry') {
      if (!isValidDate(m.date)) continue
      const text = String(m.text || log.text || '').trim()
      if (!text) continue
      entries.set(log.id, {
        id: log.id,
        date: m.date,
        time: isValidTime(m.time) ? m.time : null,
        text,
        type: ENTRY_TYPES.includes(m.entryType) ? m.entryType : 'note',
        status: 'scheduled',
        createdAt: toIso(log.createdAt),
      })
    } else if (log.event === 'calendar_status') {
      if (typeof m.refId !== 'string') continue
      if (m.status !== 'done' && m.status !== 'cancelled' && m.status !== 'scheduled') continue
      statuses.push({ refId: m.refId, status: m.status, at: toIso(log.createdAt) })
    }
  }

  statuses
    .sort((a, b) => a.at.localeCompare(b.at))
    .forEach(s => {
      const e = entries.get(s.refId)
      if (e) e.status = s.status
    })

  return Array.from(entries.values()).sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day entries lead their day, then chronological.
  if (a.time !== b.time) {
    if (a.time === null) return -1
    if (b.time === null) return 1
    return a.time.localeCompare(b.time)
  }
  return a.createdAt.localeCompare(b.createdAt)
}

/** Local epoch ms for an entry. All-day entries resolve to local midnight. */
export function entryEpoch(e: Pick<CalendarEntry, 'date' | 'time'>): number {
  const [y, m, d] = e.date.split('-').map(Number)
  const [hh, mm] = e.time ? e.time.split(':').map(Number) : [0, 0]
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime()
}

export function localDateKey(now: number): string {
  const d = new Date(now)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Active (scheduled) entries that are not yet in the past. */
export function upcomingEntries(entries: CalendarEntry[], now: number, limit = 10): CalendarEntry[] {
  const today = localDateKey(now)
  return entries
    .filter(e => e.status === 'scheduled')
    .filter(e => (e.time ? entryEpoch(e) + TIMED_GRACE_MS >= now : e.date >= today))
    .slice(0, limit)
}

/** Next timed entry still ahead of `now` — drives the countdown. */
export function nextTimedEntry(entries: CalendarEntry[], now: number): CalendarEntry | null {
  return entries.find(e => e.status === 'scheduled' && e.time && entryEpoch(e) > now) || null
}

/**
 * Which alerts are due at `now`, excluding ones already fired.
 * Only the highest phase per entry is returned — if the app opens at
 * T-0 we show T-0, not a stale T-15 followed by T-0.
 */
export function dueAlerts(entries: CalendarEntry[], now: number, fired: Set<string>): CalendarAlert[] {
  const out: CalendarAlert[] = []
  const today = localDateKey(now)

  for (const e of entries) {
    if (e.status !== 'scheduled') continue

    if (!e.time) {
      if (e.date !== today) continue
      const key = `${e.id}:DAY`
      if (!fired.has(key)) {
        out.push({ key, entryId: e.id, phase: 'DAY', precedence: 'ROUTINE', at: entryEpoch(e), entry: e })
      }
      continue
    }

    const t0 = entryEpoch(e)
    const tWarn = t0 - WARNING_LEAD_MS
    const k0 = `${e.id}:T-0`
    const kWarn = `${e.id}:T-15`

    if (now >= t0 && now <= t0 + TIMED_GRACE_MS) {
      if (!fired.has(k0)) {
        out.push({ key: k0, entryId: e.id, phase: 'T-0', precedence: 'FLASH', at: t0, entry: e })
      }
    } else if (now >= tWarn && now < t0) {
      if (!fired.has(kWarn) && !fired.has(k0)) {
        out.push({ key: kWarn, entryId: e.id, phase: 'T-15', precedence: 'IMMEDIATE', at: tWarn, entry: e })
      }
    }
  }

  return out.sort((a, b) => precedenceRank(a.precedence) - precedenceRank(b.precedence) || a.at - b.at)
}

export function precedenceRank(p: Precedence): number {
  return ['FLASH', 'IMMEDIATE', 'PRIORITY', 'ROUTINE'].indexOf(p)
}

/** Fired-alert keys recorded in the Log (cross-device dedup). */
export function firedKeysFromLogs(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const m = log.metadata || {}
    if (typeof m.refId === 'string' && typeof m.phase === 'string') set.add(`${m.refId}:${m.phase}`)
  }
  return set
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/**
 * Military date-time group: DDHHMM + zone letter + MON + YY.
 * Local time uses zone "J" (Juliet) per NATO convention; UTC uses "Z".
 *   e.g. 202330J DEC 26
 */
export function formatDTG(epoch: number, utc = false): string {
  const d = new Date(epoch)
  const p = (n: number) => String(n).padStart(2, '0')
  const day = utc ? d.getUTCDate() : d.getDate()
  const hh = utc ? d.getUTCHours() : d.getHours()
  const mm = utc ? d.getUTCMinutes() : d.getMinutes()
  const mon = utc ? d.getUTCMonth() : d.getMonth()
  const yy = (utc ? d.getUTCFullYear() : d.getFullYear()) % 100
  return `${p(day)}${p(hh)}${p(mm)}${utc ? 'Z' : 'J'} ${MONTHS[mon]} ${p(yy)}`
}

/**
 * Countdown / count-up label.
 *   T-00:14:05   (under 24h before)
 *   T-3D 04H     (24h+ before)
 *   T+00:02:10   (after)
 */
export function formatCountdown(targetEpoch: number, now: number): string {
  const diff = targetEpoch - now
  const sign = diff >= 0 ? '-' : '+'
  const abs = Math.abs(diff)
  const totalSec = Math.floor(abs / 1000)
  const days = Math.floor(totalSec / 86400)
  const hh = Math.floor((totalSec % 86400) / 3600)
  const mm = Math.floor((totalSec % 3600) / 60)
  const ss = totalSec % 60
  const p = (n: number) => String(n).padStart(2, '0')
  if (days >= 1) return `T${sign}${days}D ${p(hh)}H`
  return `T${sign}${p(hh)}:${p(mm)}:${p(ss)}`
}

/** Plain-text line written to the Log when an alert fires. */
export function alertLogText(a: CalendarAlert): string {
  const what = `${a.entry.type.toUpperCase()}: ${a.entry.text}`
  if (a.phase === 'DAY') return `[ALERT] ${a.precedence} · DAY BRIEF · ${what}`
  return `[ALERT] ${a.precedence} · ${a.phase} · ${what} @ ${a.entry.time}`
}

/** Plain-text line for a scheduled entry (keeps legacy "[SCHEDULE]" prefix). */
export function entryLogText(type: EntryType, text: string, date: string, time: string | null): string {
  const [y, m, d] = date.split('-').map(Number)
  const label = new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
  return `[SCHEDULE] ${type}: ${text} (${label}${time ? ` ${time}` : ''})`
}

/** Monday-first month grid, always 6 rows so the layout never jumps. */
export function monthGrid(year: number, month: number): string[][] {
  const first = new Date(year, month, 1)
  const isoDay = (first.getDay() + 6) % 7
  const weeks: string[][] = []
  for (let w = 0; w < 6; w++) {
    const week: string[] = []
    for (let i = 0; i < 7; i++) {
      week.push(localDateKey(new Date(year, month, 1 - isoDay + w * 7 + i).getTime()))
    }
    weeks.push(week)
  }
  return weeks
}
