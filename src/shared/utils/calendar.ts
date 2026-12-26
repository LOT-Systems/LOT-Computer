/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine: pure logic shared by server and client.
 *
 * date/time are wall-clock strings ('YYYY-MM-DD', 'HH:mm'): an entry at 14:30
 * fires at 14:30 wherever the operator is. Entries without a time are all-day.
 * Lifecycle stamps (alertedAt, ackedAt, ...) are ISO instants set by the server.
 */

export const CALENDAR_ENTRY_TYPES = ['note', 'task', 'call'] as const
export type CalendarEntryType = typeof CALENDAR_ENTRY_TYPES[number]

export const CALENDAR_ACTIONS = ['alert', 'ack', 'start', 'stop', 'cancel'] as const
export type CalendarAction = typeof CALENDAR_ACTIONS[number]

export type CalendarEntry = {
  id: string
  date: string
  time: string | null
  text: string
  entryType: CalendarEntryType
  createdAt: string
  alertedAt: string | null
  ackedAt: string | null
  startedAt: string | null
  trackedSec: number
}

export type CalendarAlert = {
  entry: CalendarEntry
  stage: 'standby' | 'execute'
  /** Milliseconds past the event. Negative while on standby. */
  offset: number
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const MAX_CALENDAR_TEXT_LENGTH = 500
/** Standby notice opens this long before a timed event. */
export const STANDBY_MS = 10 * MINUTE
/** A timed event missed while the app was closed still alerts for this long. */
export const LATE_WINDOW_MS = 24 * HOUR
/** Alerts raised later than this are recorded as late. */
export const LATE_THRESHOLD_MS = 2 * MINUTE
/** All-day entries alert at 09:00 local. */
const ALL_DAY_TIME = '09:00'

export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return false
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]
}

export function isValidTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function toCalendarEntry(log: {
  id: string
  text: string | null
  metadata: Record<string, any> | null
  createdAt: Date | string
}): CalendarEntry | null {
  const m = log.metadata || {}
  const text = m.text || log.text
  if (!isValidDate(m.date) || !text || m.cancelledAt) return null
  return {
    id: log.id,
    date: m.date,
    time: isValidTime(m.time) ? m.time : null,
    text: String(text),
    entryType: CALENDAR_ENTRY_TYPES.includes(m.entryType) ? m.entryType : 'note',
    createdAt: new Date(log.createdAt).toISOString(),
    alertedAt: m.alertedAt || null,
    ackedAt: m.ackedAt || null,
    startedAt: m.startedAt || null,
    trackedSec: Number(m.trackedSec) || 0,
  }
}

function localTimestamp(date: string, time: string): number {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  return new Date(y, mo - 1, d, h, mi).getTime()
}

/** Local instant at which the entry is due. */
export function dueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): number {
  return localTimestamp(entry.date, entry.time || ALL_DAY_TIME)
}

/** Chronological; all-day entries lead their day. */
export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  const ka = a.date + (a.time || '')
  const kb = b.date + (b.time || '')
  if (ka !== kb) return ka < kb ? -1 : 1
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

/** True once a timed entry's moment, or an all-day entry's day, is over. */
export function isPassed(entry: CalendarEntry, today: string, now: number): boolean {
  if (entry.date !== today) return entry.date < today
  return entry.time !== null && dueAt(entry) < now
}

/**
 * Alerts that should be on screen at `now`. Derived from server state alone, so
 * an alert survives a reload and stays up until it is acknowledged.
 */
export function activeAlerts(entries: CalendarEntry[], now: number): CalendarAlert[] {
  const alerts: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.ackedAt || entry.startedAt) continue
    const due = dueAt(entry)
    const created = Date.parse(entry.createdAt)
    // Recording something that already happened must not raise an alert
    if (created > due) continue
    const offset = now - due
    if (offset < 0) {
      if (entry.time && offset >= -STANDBY_MS && created <= due - STANDBY_MS) {
        alerts.push({ entry, stage: 'standby', offset })
      }
      continue
    }
    const end = entry.time
      ? due + LATE_WINDOW_MS
      : localTimestamp(entry.date, '00:00') + DAY
    if (now < end) alerts.push({ entry, stage: 'execute', offset })
  }
  return alerts.sort((a, b) => b.offset - a.offset)
}

const pad = (n: number) => String(n).padStart(2, '0')

/** 3725 -> '01:02:05' */
export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
}

/** Mission clock: 'T-00:09:41', 'T+00:00:12', 'T-3D 04H' beyond a day. */
export function formatMissionClock(offsetMs: number): string {
  const sign = offsetMs < 0 ? '-' : '+'
  // Round toward the event so T-00:00:00 is never shown early
  const sec = offsetMs < 0 ? Math.ceil(-offsetMs / SECOND) : Math.floor(offsetMs / SECOND)
  if (sec >= DAY / SECOND) {
    const hours = Math.floor(sec / 3600)
    return `T${sign}${Math.floor(hours / 24)}D ${pad(hours % 24)}H`
  }
  return `T${sign}${formatDuration(sec)}`
}
