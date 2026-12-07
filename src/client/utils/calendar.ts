/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, side-effect-free logic shared by the Calendar widget,
 * the global CalendarAlerts notifier and the Log renderer.
 *
 * Source of truth is the user's Log:
 *   calendar_entry   — an entry was scheduled   (metadata: date, time?, text, entryType)
 *   calendar_status  — an entry was closed      (metadata: entryId, status: done|cancelled)
 *   calendar_alert   — an alert was delivered   (metadata: entryId, stage)
 *
 * Entries are folded from these events, so the calendar can be rebuilt on any
 * device from the Log alone. No separate table, no drift.
 */

import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 't-15' | 't-0'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) — null for all-day entries
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: Date | string
}

/** Alert lead time for timed entries (minutes). */
export const LEAD_MINUTES = 15
/** All-day entries alert at this local hour on their date. */
export const ALL_DAY_ALERT_HOUR = 9
/** A T-0 alert older than this is considered stale and is not delivered. */
export const STALE_AFTER_MINUTES = 6 * 60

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

/** Parse a local YYYY-MM-DD (+ optional HH:mm) without UTC drift. */
export function parseLocal(date: string, time?: string | null): Dayjs {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time && isValidTime(time) ? time.split(':').map(Number) : [0, 0]
  return dayjs(new Date(y, m - 1, d, hh, mm, 0, 0))
}

/** Moment the entry is due. All-day entries are due at local midnight. */
export function getDueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): Dayjs {
  return parseLocal(entry.date, entry.time)
}

/**
 * Fold raw logs into entries. Later status events win. Duplicate creation
 * logs (double-submit) with the same date/time/text within 10s collapse.
 */
export function foldEntries(logs: LogLike[]): CalendarEntry[] {
  const statusById = new Map<string, { status: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const entryId = log.metadata?.entryId
    const status = log.metadata?.status
    if (typeof entryId !== 'string') continue
    if (status !== 'done' && status !== 'cancelled' && status !== 'open') continue
    const at = new Date(log.createdAt).getTime()
    const prev = statusById.get(entryId)
    if (!prev || at >= prev.at) statusById.set(entryId, { status, at })
  }

  const seen = new Map<string, number>()
  const entries: CalendarEntry[] = []
  const creations = logs
    .filter((l) => l.event === 'calendar_entry' && l.metadata)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  for (const log of creations) {
    const md = log.metadata || {}
    const date = md.date
    const text = String(md.text || log.text || '').trim()
    if (!isValidDate(date) || !text) continue
    const time = isValidTime(md.time) ? md.time : null
    const type: EntryType = ENTRY_TYPES.includes(md.entryType) ? md.entryType : 'note'
    const createdAt = new Date(log.createdAt).toISOString()

    const dedupeKey = `${date}|${time || ''}|${type}|${text}`
    const createdMs = new Date(log.createdAt).getTime()
    const prevMs = seen.get(dedupeKey)
    if (prevMs !== undefined && Math.abs(createdMs - prevMs) < 10_000) continue
    seen.set(dedupeKey, createdMs)

    entries.push({
      id: log.id,
      date,
      time,
      text,
      type,
      status: statusById.get(log.id)?.status || 'open',
      createdAt,
    })
  }

  return entries.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // all-day entries first within a day
  if (a.time !== b.time) {
    if (a.time === null) return -1
    if (b.time === null) return 1
    return a.time < b.time ? -1 : 1
  }
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

/** Open entries from today onward (today's passed entries stay visible until closed). */
export function getUpcoming(entries: CalendarEntry[], now: Dayjs, limit = 10): CalendarEntry[] {
  const today = now.format('YYYY-MM-DD')
  return entries.filter((e) => e.status === 'open' && e.date >= today).slice(0, limit)
}

/** Open entries from earlier days that were never closed. */
export function getOverdue(entries: CalendarEntry[], now: Dayjs): CalendarEntry[] {
  const today = now.format('YYYY-MM-DD')
  return entries.filter((e) => e.status === 'open' && e.date < today && e.type !== 'note')
}

/**
 * Month grid, Monday-first. Built from a fixed day-1 anchor (independent of
 * today's date) and trimmed so no fully out-of-month trailing week renders.
 */
export function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs(new Date(year, month, 1))
  const isoOffset = (first.day() + 6) % 7
  let current = first.subtract(isoOffset, 'day')
  const weeks: Dayjs[][] = []
  for (let w = 0; w < 6; w++) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) {
      week.push(current)
      current = current.add(1, 'day')
    }
    weeks.push(week)
    // stop once the following week starts in the next month
    if (current.month() !== month && w >= 3) break
  }
  return weeks
}

// ─── Alert scheduling ────────────────────────────────────────────────────────

export type DueAlert = {
  key: string // `${entryId}:${stage}`
  entry: CalendarEntry
  stage: AlertStage
  dueAt: Dayjs
}

export function alertKey(entryId: string, stage: AlertStage): string {
  return `${entryId}:${stage}`
}

/** When a given stage should fire, or null if the stage doesn't apply. */
export function getAlertTime(entry: CalendarEntry, stage: AlertStage): Dayjs | null {
  const due = getDueAt(entry)
  if (entry.time === null) {
    // all-day: single T-0 alert at 09:00 local on the day
    return stage === 't-0' ? due.hour(ALL_DAY_ALERT_HOUR) : null
  }
  return stage === 't-15' ? due.subtract(LEAD_MINUTES, 'minute') : due
}

/**
 * Alerts that should be delivered right now and haven't been yet.
 * - T-15 fires inside [due-15m, due).        Skipped once due has passed.
 * - T-0 fires inside [due, due+6h] (timed) or on the day from 09:00 (all-day).
 */
export function getDueAlerts(
  entries: CalendarEntry[],
  now: Dayjs,
  delivered: Set<string>
): DueAlert[] {
  const out: DueAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const dueAt = getDueAt(entry)
    for (const stage of ['t-15', 't-0'] as AlertStage[]) {
      const key = alertKey(entry.id, stage)
      if (delivered.has(key)) continue
      const fireAt = getAlertTime(entry, stage)
      if (!fireAt || now.isBefore(fireAt)) continue

      if (stage === 't-15') {
        if (!now.isBefore(dueAt)) continue // window passed — T-0 covers it
      } else if (entry.time === null) {
        if (now.format('YYYY-MM-DD') !== entry.date) continue
      } else if (now.diff(dueAt, 'minute') > STALE_AFTER_MINUTES) {
        continue
      }
      out.push({ key, entry, stage, dueAt })
    }
  }
  // If both stages are due at once (e.g. app opened late), keep only T-0.
  const t0 = new Set(out.filter((a) => a.stage === 't-0').map((a) => a.entry.id))
  return out.filter((a) => a.stage === 't-0' || !t0.has(a.entry.id))
}

/** Alert keys already recorded in the Log (cross-device dedupe). */
export function deliveredFromLogs(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const id = log.metadata?.entryId
    const stage = log.metadata?.stage
    if (typeof id === 'string' && (stage === 't-15' || stage === 't-0')) {
      set.add(alertKey(id, stage))
    }
  }
  return set
}

// ─── Military-grade formatting ───────────────────────────────────────────────

/** Date-Time Group, local zone: "071430L DEC 26". All-day: "07----L DEC 26". */
export function formatDTG(entry: Pick<CalendarEntry, 'date' | 'time'>): string {
  const d = getDueAt(entry)
  const hhmm = entry.time ? entry.time.replace(':', '') : '----'
  return `${d.format('DD')}${hhmm}L ${d.format('MMM YY').toUpperCase()}`
}

/** "1430 HRS" or "ALL DAY". */
export function formatHrs(time: string | null): string {
  return time ? `${time.replace(':', '')} HRS` : 'ALL DAY'
}

/**
 * Countdown relative to due: "T-2D 04H", "T-04:15", "T-00:42", "T+01:20".
 * All-day entries count in days only ("T-3D", "TODAY").
 */
export function formatCountdown(entry: Pick<CalendarEntry, 'date' | 'time'>, now: Dayjs): string {
  if (entry.time === null) {
    const days = parseLocal(entry.date).diff(now.startOf('day'), 'day')
    if (days === 0) return 'TODAY'
    return days > 0 ? `T-${days}D` : `T+${-days}D`
  }
  const diffMin = getDueAt(entry).diff(now, 'minute', true)
  const sign = diffMin >= 0 ? '-' : '+'
  const abs = Math.floor(Math.abs(diffMin))
  const days = Math.floor(abs / 1440)
  const hours = Math.floor((abs % 1440) / 60)
  const mins = abs % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  if (days > 0) return `T${sign}${days}D ${pad(hours)}H`
  return `T${sign}${pad(hours)}:${pad(mins)}`
}

export function typeCode(type: EntryType): string {
  return type === 'call' ? 'CALL' : type === 'task' ? 'TASK' : 'NOTE'
}

/** Priority wording for the alert header. Calls are time-critical. */
export function priorityOf(type: EntryType): 'FLASH' | 'IMMEDIATE' | 'ROUTINE' {
  return type === 'call' ? 'FLASH' : type === 'task' ? 'IMMEDIATE' : 'ROUTINE'
}

/** Log line written when an entry is scheduled. */
export function scheduleLogText(entry: Pick<CalendarEntry, 'date' | 'time' | 'text' | 'type'>): string {
  return `[SCHEDULE] ${typeCode(entry.type)} · ${entry.text} · ${formatDTG(entry)}`
}
