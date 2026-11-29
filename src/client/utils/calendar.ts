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
 * Storage model (event-sourced over Log, no schema change):
 *   calendar_entry   — creation. metadata { date, time?, text, entryType }
 *                      the entry's ID is the log ID of this record.
 *   calendar_done    — status: completed.  metadata { entryId, ... }
 *   calendar_cancel  — status: scrubbed.   metadata { entryId, ... }
 *   calendar_alert   — a notification fired. metadata { entryId, kind, ... }
 *                      persisted so an alert fires once across reloads/devices.
 *
 * Every function here takes `now` explicitly so the scheduler is testable
 * and deterministic.
 */

import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancel'
export type AlertKind = 'T-15' | 'T-0' | 'DAY'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export const CALENDAR_EVENTS = [
  'calendar_entry',
  'calendar_done',
  'calendar_cancel',
  'calendar_alert',
] as const

export type CalendarLog = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (24h, local) or null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type DueAlert = {
  key: string // `${entryId}:${kind}` — idempotency key
  kind: AlertKind
  entry: CalendarEntry
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const LEAD_MINUTES = 15
/** T-0 alerts older than this are considered stale and are not fired. */
export const T0_GRACE_MINUTES = 60
/** All-day entries alert from this local hour on the day. */
export const DAY_ALERT_HOUR = 8

export const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// ─── Validation ──────────────────────────────────────────────────────────────

export function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const d = dayjs(s)
  return d.isValid() && d.format('YYYY-MM-DD') === s
}

export function isValidTime(s: unknown): s is string {
  return typeof s === 'string' && TIME_RE.test(s)
}

/** Accepts "9", "930", "0930", "9:30", "21.05" → "HH:mm" or null. */
export function normalizeTime(input: string): string | null {
  const raw = input.trim().replace(/[.h]/gi, ':')
  if (!raw) return null
  let h: number
  let m: number
  if (raw.includes(':')) {
    const [hs, ms = '0'] = raw.split(':')
    if (!/^\d{1,2}$/.test(hs) || !/^\d{1,2}$/.test(ms)) return null
    h = Number(hs)
    m = Number(ms)
  } else if (/^\d{1,4}$/.test(raw)) {
    if (raw.length <= 2) {
      h = Number(raw)
      m = 0
    } else {
      h = Number(raw.slice(0, raw.length - 2))
      m = Number(raw.slice(-2))
    }
  } else {
    return null
  }
  if (h > 23 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function asType(t: unknown): EntryType {
  return t === 'task' || t === 'call' ? t : 'note'
}

// ─── Grid ────────────────────────────────────────────────────────────────────

/**
 * ISO (Monday-first) month grid. Built from an explicit first-of-month so it
 * never overflows (the old `dayjs().month(m)` drifted when today was the 31st).
 */
export function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs(new Date(year, month, 1))
  const last = first.endOf('month')
  const isoOffset = (first.day() + 6) % 7
  let current = first.subtract(isoOffset, 'day')
  const weeks: Dayjs[][] = []
  while (weeks.length < 6 && (weeks.length < 5 || !current.isAfter(last, 'day'))) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) {
      week.push(current)
      current = current.add(1, 'day')
    }
    weeks.push(week)
  }
  return weeks
}

// ─── Fold logs → entries ─────────────────────────────────────────────────────

export function buildEntries(logs: CalendarLog[]): CalendarEntry[] {
  const status = new Map<string, { s: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_done' && log.event !== 'calendar_cancel') continue
    const id = log.metadata?.entryId
    if (typeof id !== 'string') continue
    const at = new Date(log.createdAt).getTime()
    const prev = status.get(id)
    // Latest status wins. `reopen` is expressed as calendar_done { reopen: true }.
    if (!prev || at >= prev.at) {
      const s: EntryStatus = log.metadata?.reopen
        ? 'open'
        : log.event === 'calendar_done'
          ? 'done'
          : 'cancel'
      status.set(id, { s, at })
    }
  }

  const seen = new Set<string>()
  const out: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || seen.has(log.id)) continue
    const m = log.metadata || {}
    const text = String(m.text || log.text || '').trim()
    if (!isValidDate(m.date) || !text) continue
    seen.add(log.id)
    out.push({
      id: log.id,
      date: m.date,
      time: isValidTime(m.time) ? m.time : null,
      text,
      type: asType(m.entryType),
      status: status.get(log.id)?.s ?? 'open',
      createdAt: new Date(log.createdAt).toISOString(),
    })
  }
  return out.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // all-day first, then by time
  const at = a.time ?? ''
  const bt = b.time ?? ''
  if (at !== bt) return at < bt ? -1 : 1
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

export function firedAlertKeys(logs: CalendarLog[]): Set<string> {
  const keys = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const id = log.metadata?.entryId
    const kind = log.metadata?.kind
    if (typeof id === 'string' && typeof kind === 'string') keys.add(`${id}:${kind}`)
  }
  return keys
}

// ─── Time ────────────────────────────────────────────────────────────────────

export function entryMoment(e: Pick<CalendarEntry, 'date' | 'time'>): Dayjs {
  const [y, mo, d] = e.date.split('-').map(Number)
  if (!e.time) return dayjs(new Date(y, mo - 1, d, 0, 0, 0, 0))
  const [h, mi] = e.time.split(':').map(Number)
  return dayjs(new Date(y, mo - 1, d, h, mi, 0, 0))
}

/** Upcoming = open and not yet in the past (all-day counts for the whole day). */
export function isUpcoming(e: CalendarEntry, now: Dayjs): boolean {
  if (e.status !== 'open') return false
  if (!e.time) return e.date >= now.format('YYYY-MM-DD')
  return !entryMoment(e).isBefore(now.subtract(T0_GRACE_MINUTES, 'minute'))
}

/** Open tasks/calls whose moment has passed — surfaced as OVERDUE. */
export function isOverdue(e: CalendarEntry, now: Dayjs): boolean {
  if (e.status !== 'open' || e.type === 'note') return false
  if (!e.time) return e.date < now.format('YYYY-MM-DD')
  return entryMoment(e).isBefore(now.subtract(T0_GRACE_MINUTES, 'minute'))
}

/**
 * Military countdown.
 *   T-3D · T-04:12 (h:m) · T-00:09 · NOW · T+00:20 · OVERDUE
 */
export function countdown(e: CalendarEntry, now: Dayjs): string {
  if (e.status === 'done') return 'DONE'
  if (e.status === 'cancel') return 'SCRUB'
  const todayKey = now.format('YYYY-MM-DD')
  if (!e.time) {
    if (e.date === todayKey) return 'TODAY'
    const days = entryMoment(e).diff(now.startOf('day'), 'day')
    return days > 0 ? `T-${days}D` : 'OVERDUE'
  }
  const mins = entryMoment(e).diff(now, 'minute')
  if (mins >= 24 * 60) return `T-${Math.floor(mins / (24 * 60))}D`
  if (mins > 0) return `T-${hm(mins)}`
  if (mins === 0) return 'NOW'
  if (-mins <= T0_GRACE_MINUTES) return `T+${hm(-mins)}`
  return 'OVERDUE'
}

function hm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/**
 * Military Date-Time Group, local time zone (suffix J = "Juliet", local).
 *   291430J NOV 26     (timed)
 *   29----J NOV 26     (all-day)
 */
export function toDTG(e: Pick<CalendarEntry, 'date' | 'time'>): string {
  const m = entryMoment(e)
  const dd = String(m.date()).padStart(2, '0')
  const hhmm = e.time ? e.time.replace(':', '') : '----'
  return `${dd}${hhmm}J ${MON[m.month()]} ${String(m.year()).slice(-2)}`
}

/** Short, stable, human-readable designator: CAL-7F3A. */
export function designator(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9]/g, '')
  return `CAL-${clean.slice(-4).toUpperCase().padStart(4, '0')}`
}

// ─── Alert scheduler ─────────────────────────────────────────────────────────

/**
 * Which alerts should fire right now. Windows are bounded so that opening the
 * app after a long absence does not unleash a backlog of stale alarms:
 *   T-15  fires in [t-15m, t)
 *   T-0   fires in [t, t+60m]
 *   DAY   (all-day) fires on the day, from 08:00 local
 * An entry yields at most one alert per tick (the most urgent).
 */
export function dueAlerts(
  entries: CalendarEntry[],
  now: Dayjs,
  fired: Set<string>
): DueAlert[] {
  const out: DueAlert[] = []
  const todayKey = now.format('YYYY-MM-DD')
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    if (!entry.time) {
      if (entry.date !== todayKey || now.hour() < DAY_ALERT_HOUR) continue
      const key = `${entry.id}:DAY`
      if (!fired.has(key)) out.push({ key, kind: 'DAY', entry })
      continue
    }
    const t = entryMoment(entry)
    const diff = t.diff(now, 'second')
    if (diff <= 0 && -diff <= T0_GRACE_MINUTES * 60) {
      const key = `${entry.id}:T-0`
      if (!fired.has(key)) out.push({ key, kind: 'T-0', entry })
    } else if (diff > 0 && diff <= LEAD_MINUTES * 60) {
      const key = `${entry.id}:T-15`
      if (!fired.has(key)) out.push({ key, kind: 'T-15', entry })
    }
  }
  return out
}

/** Milliseconds until the next moment the scheduler's answer could change. */
export function msUntilNextBoundary(entries: CalendarEntry[], now: Dayjs): number {
  const cap = 60_000
  let best = cap
  for (const e of entries) {
    if (e.status !== 'open' || !e.time) continue
    const t = entryMoment(e)
    for (const b of [t.subtract(LEAD_MINUTES, 'minute'), t]) {
      const ms = b.diff(now)
      if (ms > 0 && ms < best) best = ms
    }
  }
  return Math.max(1_000, best)
}

// ─── Copy ────────────────────────────────────────────────────────────────────

export function alertHeadline(a: DueAlert): string {
  const type = a.entry.type.toUpperCase()
  if (a.kind === 'T-15') return `${type} IN ${LEAD_MINUTES} MIN`
  if (a.kind === 'T-0') return `${type} · EXECUTE`
  return `${type} · TODAY`
}

export function alertLogText(a: DueAlert): string {
  return `[ALERT] ${designator(a.entry.id)} ${a.kind} ${a.entry.type.toUpperCase()}: ${a.entry.text} (${toDTG(a.entry)})`
}

export function entryLogText(e: Pick<CalendarEntry, 'date' | 'time' | 'text' | 'type'>): string {
  const when = dayjs(e.date).format('dddd, MMMM D, YYYY') + (e.time ? ` ${e.time}` : '')
  return `[SCHEDULE] ${e.type}: ${e.text} (${when})`
}
