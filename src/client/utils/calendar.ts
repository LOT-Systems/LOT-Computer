/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, side-effect-free logic for the Calendar widget.
 *
 * Source of truth is the Log stream:
 *   calendar_entry  → a scheduled item  { date, time?, text, entryType }
 *   calendar_alert  → an alert or status record bound to an entry by refId
 *                     { refId, phase: 'T-15' | 'T-0' | 'DAY' | 'DONE' | 'SCRUB' }
 *
 * Because alerts are persisted as logs, dedupe survives reloads and devices:
 * an alert that is already in the Log is never fired twice.
 */

import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'scrub'
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'
export type StatusPhase = 'DONE' | 'SCRUB'
export type Precedence = 'FLASH' | 'PRIORITY' | 'ROUTINE'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (24h) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
  /** Epoch ms the entry was scheduled (0 if unknown). */
  createdAt: number
}

export type DueAlert = {
  key: string // `${entry.id}:${phase}`
  entry: CalendarEntry
  phase: AlertPhase
  precedence: Precedence
  /** Minutes from due time (negative = before, positive = after). */
  deltaMin: number
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: Date | string
}

/** Lead time for the pre-alert on timed entries. */
export const LEAD_MIN = 15
/** A T-0 alert is still fired if the app was closed at due time, up to this late. */
export const LATE_WINDOW_MIN = 6 * 60
/** All-day entries alert from this local hour on the day itself. */
export const DAY_ALERT_HOUR = 8

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export const PHASE_PRECEDENCE: Record<AlertPhase, Precedence> = {
  'T-0': 'FLASH',
  'T-15': 'PRIORITY',
  DAY: 'ROUTINE',
}

export function isValidTime(t: unknown): t is string {
  return typeof t === 'string' && TIME_RE.test(t)
}

/** Build the calendar from the log stream, folding DONE/SCRUB status records into entries. */
export function parseEntries(logs: LogLike[]): CalendarEntry[] {
  const status = new Map<string, EntryStatus>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const refId = log.metadata?.refId
    const phase = log.metadata?.phase
    if (typeof refId !== 'string') continue
    if (phase === 'DONE') status.set(refId, 'done')
    else if (phase === 'SCRUB' && status.get(refId) !== 'done') status.set(refId, 'scrub')
  }

  const out: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date
    const text = (log.metadata.text as string) || log.text || ''
    if (typeof date !== 'string' || !DATE_RE.test(date) || !text) continue
    const rawType = log.metadata.entryType
    out.push({
      id: log.id,
      date,
      time: isValidTime(log.metadata.time) ? log.metadata.time : null,
      text,
      type: ENTRY_TYPES.includes(rawType) ? rawType : 'note',
      status: status.get(log.id) || 'open',
      createdAt: log.createdAt ? new Date(log.createdAt).getTime() || 0 : 0,
    })
  }
  return out.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day items first, then by time.
  const at = a.time ?? ''
  const bt = b.time ?? ''
  return at.localeCompare(bt)
}

/** Local moment the entry is due. All-day entries resolve to the start of their day. */
export function dueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): Dayjs {
  const [y, m, d] = entry.date.split('-').map(Number)
  if (entry.time) {
    const [hh, mm] = entry.time.split(':').map(Number)
    return dayjs(new Date(y, m - 1, d, hh, mm, 0, 0))
  }
  return dayjs(new Date(y, m - 1, d, 0, 0, 0, 0))
}

/** Set of `${refId}:${phase}` keys already recorded in the Log. */
export function alertedKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const refId = log.metadata?.refId
    const phase = log.metadata?.phase
    if (typeof refId === 'string' && typeof phase === 'string') set.add(`${refId}:${phase}`)
  }
  return set
}

/**
 * Which alerts must fire now. Pure: same inputs → same outputs.
 *  - Timed entry: T-15 inside [due-15m, due), T-0 inside [due, due+6h].
 *    If the T-0 window is reached, the stale T-15 is not fired.
 *  - All-day entry: DAY on its date from 08:00 local.
 *  - Done / scrubbed entries never alert.
 */
export function computeDueAlerts(
  entries: CalendarEntry[],
  alerted: Set<string>,
  now: Dayjs = dayjs()
): DueAlert[] {
  const out: DueAlert[] = []
  const nowMs = now.valueOf()
  const todayKey = now.format('YYYY-MM-DD')

  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const due = dueAt(entry)
    const deltaMin = Math.round((nowMs - due.valueOf()) / 60000)
    const push = (phase: AlertPhase, windowStartMs: number) => {
      const key = `${entry.id}:${phase}`
      if (alerted.has(key)) return
      // Scheduled after the window opened → the operator already knows; no alert.
      if (entry.createdAt && entry.createdAt > windowStartMs) return
      out.push({ key, entry, phase, precedence: PHASE_PRECEDENCE[phase], deltaMin })
    }

    if (entry.time) {
      const diff = nowMs - due.valueOf()
      if (diff >= 0 && diff <= LATE_WINDOW_MIN * 60000) push('T-0', due.valueOf())
      else if (diff < 0 && diff >= -LEAD_MIN * 60000) push('T-15', due.valueOf() - LEAD_MIN * 60000)
    } else if (entry.date === todayKey && now.hour() >= DAY_ALERT_HOUR) {
      push('DAY', due.add(DAY_ALERT_HOUR, 'hour').valueOf())
    }
  }
  // FLASH first, then PRIORITY, then ROUTINE.
  const rank: Record<Precedence, number> = { FLASH: 0, PRIORITY: 1, ROUTINE: 2 }
  return out.sort((a, b) => rank[a.precedence] - rank[b.precedence])
}

/** Open entries from today onward (today's past-due timed items stay visible until the day ends). */
export function upcoming(entries: CalendarEntry[], now: Dayjs = dayjs(), limit = 10): CalendarEntry[] {
  const today = now.format('YYYY-MM-DD')
  return entries.filter(e => e.status === 'open' && e.date >= today).slice(0, limit)
}

const pad = (n: number) => String(Math.abs(n)).padStart(2, '0')

/**
 * Military countdown relative to now.
 *   ≥ 1 day  → T-3D 04H
 *   < 1 day  → T-03:15  (hours:minutes)
 *   past due → T+00:05
 */
export function countdown(entry: Pick<CalendarEntry, 'date' | 'time'>, now: Dayjs = dayjs()): string {
  if (!entry.time) {
    const days = dueAt(entry).diff(now.startOf('day'), 'day')
    if (days === 0) return 'TODAY'
    if (days === 1) return 'T-1D'
    return days > 0 ? `T-${days}D` : `T+${-days}D`
  }
  const totalMin = Math.round((dueAt(entry).valueOf() - now.valueOf()) / 60000)
  const sign = totalMin >= 0 ? '-' : '+'
  const abs = Math.abs(totalMin)
  const d = Math.floor(abs / 1440)
  const h = Math.floor((abs % 1440) / 60)
  const m = abs % 60
  if (d > 0) return `T${sign}${d}D ${pad(h)}H`
  return `T${sign}${pad(h)}:${pad(m)}`
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** Date-Time Group in local time (zone J / Juliet): 111430J DEC 26. */
export function dtg(d: Dayjs = dayjs()): string {
  return `${pad(d.date())}${pad(d.hour())}${pad(d.minute())}J ${MONTHS[d.month()]} ${pad(d.year() % 100)}`
}

/** Calendar grid (Mon-first) for a month. Built from a Date so day-of-month never overflows. */
export function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs(new Date(year, month, 1))
  const last = first.endOf('month')
  const isoDay = first.day() === 0 ? 6 : first.day() - 1
  let current = first.subtract(isoDay, 'day')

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

export function alertLogText(a: DueAlert, now: Dayjs = dayjs()): string {
  const when = a.entry.time ? `${a.entry.date} ${a.entry.time}` : a.entry.date
  return `[CAL-ALRT] ${a.precedence} ${a.phase} · ${a.entry.type.toUpperCase()}: ${a.entry.text} (${when}) · ${dtg(now)}`
}
