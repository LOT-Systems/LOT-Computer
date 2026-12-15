/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, framework-free logic for the Calendar widget.
 *
 * The Log is the single source of truth (append-only):
 *   calendar_entry   — a scheduled note / task / call   { id, date, time?, text, entryType }
 *   calendar_status  — a resolution of an entry          { entryId, status: done|cancelled }
 *   calendar_alert   — an alert that fired for an entry  { entryId, phase, ... }
 *
 * Everything here is derived from those logs, so state survives reloads
 * and devices. Nothing in this file touches React, the DOM or storage.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
/** T-15: fifteen minutes out · T-0: at the mark · DAY: all-day entry, day of */
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']
export const ALERT_LEAD_MIN = 15
/** How long after the mark a T-0 alert may still fire (e.g. tab was asleep). */
export const ALERT_GRACE_MIN = 60
/** All-day entries alert from this local hour onward. */
export const DAY_ALERT_HOUR = 8

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local, 24h) or null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type CalendarAlert = {
  key: string // `${entryId}:${phase}`
  entry: CalendarEntry
  phase: AlertPhase
  at: number // epoch ms the alert is anchored to (event time, or day start)
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: Date | string
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

/**
 * Normalise loose user input to HH:mm. Accepts "1430", "14:30", "9:05",
 * "930", "9". Returns null for empty input, undefined for invalid input.
 */
export function parseTime(input: string): string | null | undefined {
  const s = (input || '').trim()
  if (!s) return null
  let h: number
  let m: number
  const colon = s.match(/^(\d{1,2}):(\d{2})$/)
  const digits = s.match(/^(\d{1,4})$/)
  if (colon) {
    h = Number(colon[1])
    m = Number(colon[2])
  } else if (digits) {
    const d = digits[1]
    if (d.length <= 2) {
      h = Number(d)
      m = 0
    } else {
      h = Number(d.slice(0, d.length - 2))
      m = Number(d.slice(-2))
    }
  } else {
    return undefined
  }
  if (h > 23 || m > 59) return undefined
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Local epoch ms for an entry's anchor (time, or 00:00 for all-day). */
export function entryEpoch(date: string, time: string | null): number {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
}

export function localDateKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Military time: "14:30" → "1430". */
export function milTime(time: string | null): string {
  return time ? time.replace(':', '') : '----'
}

/**
 * Countdown label. Positive = before the mark ("T-02:14:05"),
 * negative = after ("T+00:03:10"). Days are folded in when ≥ 24h ("T-3D 04:00").
 */
export function formatTMinus(deltaMs: number): string {
  const sign = deltaMs >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(deltaMs) / 1000)
  const days = Math.floor(s / 86400)
  s -= days * 86400
  const hh = String(Math.floor(s / 3600)).padStart(2, '0')
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  if (days > 0) return `T${sign}${days}D ${hh}:${mm}`
  return `T${sign}${hh}:${mm}:${ss}`
}

function asType(v: unknown): EntryType {
  return v === 'task' || v === 'call' ? v : 'note'
}

/**
 * Build the calendar from raw logs. Legacy entries (written before entry ids
 * existed) fall back to their log id, so every entry is addressable.
 */
export function buildEntries(logs: LogLike[]): CalendarEntry[] {
  const status = new Map<string, { status: EntryStatus; at: string }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const id = log.metadata?.entryId
    const st = log.metadata?.status
    if (typeof id !== 'string' || (st !== 'done' && st !== 'cancelled' && st !== 'open')) continue
    const at = String(log.createdAt ?? '')
    const prev = status.get(id)
    // Latest resolution wins (logs arrive newest-first, but don't rely on it).
    if (!prev || new Date(at).getTime() >= new Date(prev.at).getTime()) {
      status.set(id, { status: st, at })
    }
  }

  const seen = new Set<string>()
  const out: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const m = log.metadata
    const date = m.date
    const text = String(m.text || '').trim()
    if (!isValidDate(date) || !text) continue
    const id = typeof m.id === 'string' && m.id ? m.id : log.id
    if (seen.has(id)) continue
    seen.add(id)
    const time = typeof m.time === 'string' && TIME_RE.test(m.time) ? m.time : null
    out.push({
      id,
      date,
      time,
      text,
      type: asType(m.entryType),
      status: status.get(id)?.status ?? 'open',
      createdAt: String(log.createdAt ?? ''),
    })
  }
  return out.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // All-day entries lead the day, then chronological.
  if (a.time !== b.time) {
    if (a.time === null) return -1
    if (b.time === null) return 1
    return a.time < b.time ? -1 : 1
  }
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

/** Open entries still ahead (today's all-day entries and timed ones not yet past grace). */
export function upcoming(entries: CalendarEntry[], now: number, limit = 10): CalendarEntry[] {
  const today = localDateKey(now)
  return entries
    .filter((e) => e.status === 'open')
    .filter((e) => {
      if (e.date > today) return true
      if (e.date < today) return false
      if (!e.time) return true
      return entryEpoch(e.date, e.time) + ALERT_GRACE_MIN * 60_000 > now
    })
    .slice(0, limit)
}

/** Open entries whose moment has passed without resolution. */
export function overdue(entries: CalendarEntry[], now: number): CalendarEntry[] {
  const today = localDateKey(now)
  return entries.filter((e) => {
    if (e.status !== 'open' || e.type === 'note') return false
    if (e.date < today) return true
    if (e.date === today && e.time) return entryEpoch(e.date, e.time) + ALERT_GRACE_MIN * 60_000 <= now
    return false
  })
}

/** Keys of alerts already fired, read from calendar_alert logs. */
export function firedAlertKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const id = log.metadata?.entryId
    const phase = log.metadata?.phase
    if (typeof id === 'string' && typeof phase === 'string') set.add(`${id}:${phase}`)
  }
  return set
}

/**
 * Which alerts are live right now. Rules:
 *  - timed entry: T-15 in [t-15m, t); T-0 in [t, t+grace). A T-15 never
 *    fires once T-0 is live, so a late load yields exactly one alert.
 *  - all-day entry: DAY on the date itself from DAY_ALERT_HOUR onward.
 *  - resolved (done/cancelled) entries never alert.
 *  - anything in `fired` is skipped (idempotent across reloads and devices).
 */
export function dueAlerts(entries: CalendarEntry[], now: number, fired: Set<string>): CalendarAlert[] {
  const today = localDateKey(now)
  const hour = new Date(now).getHours()
  const out: CalendarAlert[] = []
  for (const e of entries) {
    if (e.status !== 'open') continue
    if (e.time) {
      const t = entryEpoch(e.date, e.time)
      let phase: AlertPhase | null = null
      if (now >= t && now < t + ALERT_GRACE_MIN * 60_000) phase = 'T-0'
      else if (now >= t - ALERT_LEAD_MIN * 60_000 && now < t) phase = 'T-15'
      if (!phase) continue
      const key = `${e.id}:${phase}`
      if (fired.has(key)) continue
      out.push({ key, entry: e, phase, at: t })
    } else {
      if (e.date !== today || hour < DAY_ALERT_HOUR) continue
      const key = `${e.id}:DAY`
      if (fired.has(key)) continue
      out.push({ key, entry: e, phase: 'DAY', at: entryEpoch(e.date, null) })
    }
  }
  return out.sort((a, b) => a.at - b.at)
}

/** Milliseconds until the next alert boundary — lets the scheduler sleep precisely. */
export function nextAlertBoundary(entries: CalendarEntry[], now: number): number | null {
  let best: number | null = null
  const consider = (ms: number) => {
    if (ms > now && (best === null || ms < best)) best = ms
  }
  for (const e of entries) {
    if (e.status !== 'open') continue
    if (e.time) {
      const t = entryEpoch(e.date, e.time)
      consider(t - ALERT_LEAD_MIN * 60_000)
      consider(t)
    } else {
      consider(entryEpoch(e.date, null) + DAY_ALERT_HOUR * 3_600_000)
    }
  }
  return best === null ? null : (best as number) - now
}

export function newEntryId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {}
  return `cal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** Priority code shown on alerts: calls are FLASH, tasks IMMEDIATE, notes ROUTINE. */
export function priorityOf(type: EntryType): 'FLASH' | 'IMMEDIATE' | 'ROUTINE' {
  return type === 'call' ? 'FLASH' : type === 'task' ? 'IMMEDIATE' : 'ROUTINE'
}

export function phaseLabel(phase: AlertPhase): string {
  return phase === 'T-15' ? `T-${ALERT_LEAD_MIN} MIN` : phase === 'T-0' ? 'MARK' : 'DAY OF'
}
