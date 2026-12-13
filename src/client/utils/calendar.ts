/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, side-effect-free logic for the Calendar widget.
 *
 * The Log is the single source of truth (append-only / event-sourced):
 *   calendar_entry     → creates an entry        (metadata: date, time?, text, entryType)
 *   calendar_complete  → marks entry done        (metadata: entryId)
 *   calendar_cancel    → voids entry             (metadata: entryId)
 *   calendar_alert     → records a fired alert   (metadata: entryId, stage, alertKey)
 *
 * Nothing is ever mutated or deleted; state is folded from the event stream,
 * so the calendar survives reloads, devices and cache resets.
 */

import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'void'
export type AlertStage = 'T-15' | 'T-0' | 'DAY'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export const CAL_EVENTS = {
  entry: 'calendar_entry',
  complete: 'calendar_complete',
  cancel: 'calendar_cancel',
  alert: 'calendar_alert',
} as const

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (local) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
}

export type CalendarAlert = {
  key: string
  entry: CalendarEntry
  stage: AlertStage
  dueAt: number
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: Date | string
}

/** Lead time for the pre-alert on timed entries. */
export const PRE_ALERT_MIN = 15
/** A T-0 alert is still delivered if the app opens up to this long after due. */
export const T0_GRACE_MIN = 60
/** All-day entries alert from this local hour on the day itself. */
export const DAY_ALERT_HOUR = 8

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const isValidDate = (s: unknown): s is string =>
  typeof s === 'string' && DATE_RE.test(s) && dayjs(s).isValid()

export const isValidTime = (s: unknown): s is string =>
  typeof s === 'string' && TIME_RE.test(s)

/** Fold the log stream into calendar entries with their current status. */
export function buildEntries(logs: LogLike[]): CalendarEntry[] {
  const done = new Set<string>()
  const voided = new Set<string>()
  for (const log of logs) {
    const ref = log.metadata?.entryId
    if (typeof ref !== 'string') continue
    if (log.event === CAL_EVENTS.complete) done.add(ref)
    else if (log.event === CAL_EVENTS.cancel) voided.add(ref)
  }

  const entries: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== CAL_EVENTS.entry || !log.metadata) continue
    const m = log.metadata
    const text = String(m.text || log.text || '').trim()
    if (!isValidDate(m.date) || !text) continue
    const type: EntryType = ENTRY_TYPES.includes(m.entryType) ? m.entryType : 'note'
    entries.push({
      id: log.id,
      date: m.date,
      time: isValidTime(m.time) ? m.time : null,
      text,
      type,
      status: voided.has(log.id) ? 'void' : done.has(log.id) ? 'done' : 'open',
    })
  }
  return entries.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day entries lead the day, then chronological.
  if (a.time === b.time) return a.id.localeCompare(b.id)
  if (a.time === null) return -1
  if (b.time === null) return 1
  return a.time.localeCompare(b.time)
}

/** Moment the entry is due (local). All-day entries resolve to DAY_ALERT_HOUR. */
export function entryDueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): Dayjs {
  const [h, m] = entry.time ? entry.time.split(':').map(Number) : [DAY_ALERT_HOUR, 0]
  return dayjs(entry.date).hour(h).minute(m).second(0).millisecond(0)
}

/** End of the entry's relevance — used for overdue detection. */
export function entryEndsAt(entry: Pick<CalendarEntry, 'date' | 'time'>): Dayjs {
  return entry.time ? entryDueAt(entry) : dayjs(entry.date).endOf('day')
}

export const isOverdue = (entry: CalendarEntry, now: number): boolean =>
  entry.status === 'open' && entryEndsAt(entry).valueOf() < now

export const alertKey = (entryId: string, stage: AlertStage) => `${entryId}:${stage}`

/** Alert keys already recorded in the Log (cross-device de-duplication). */
export function firedAlertKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event === CAL_EVENTS.alert && typeof log.metadata?.alertKey === 'string') {
      set.add(log.metadata.alertKey)
    }
  }
  return set
}

/**
 * Alerts that should fire right now. Windows are bounded so reopening the app
 * hours later never floods the operator with stale alerts.
 *   timed:   T-15 in [due-15m, due)   ·  T-0 in [due, due+60m)
 *   all-day: DAY  from DAY_ALERT_HOUR to end of that day
 * When both T-15 and T-0 are eligible only the latest stage fires.
 */
export function computeDueAlerts(
  entries: CalendarEntry[],
  now: number,
  fired: Set<string>
): CalendarAlert[] {
  const out: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const due = entryDueAt(entry).valueOf()

    let stage: AlertStage | null = null
    if (entry.time) {
      if (now >= due && now < due + T0_GRACE_MIN * 60_000) stage = 'T-0'
      else if (now >= due - PRE_ALERT_MIN * 60_000 && now < due) stage = 'T-15'
    } else if (now >= due && now <= entryEndsAt(entry).valueOf()) {
      stage = 'DAY'
    }
    if (!stage) continue

    const key = alertKey(entry.id, stage)
    if (fired.has(key)) continue
    out.push({ key, entry, stage, dueAt: due })
  }
  return out
}

/** Countdown readout: T-3D 04H · T-02H 15M · T-07M · T+12M */
export function formatCountdown(ms: number): string {
  const sign = ms >= 0 ? '-' : '+'
  const totalMin = Math.floor(Math.abs(ms) / 60_000)
  const d = Math.floor(totalMin / 1440)
  const h = Math.floor((totalMin % 1440) / 60)
  const m = totalMin % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  if (d > 0) return `T${sign}${d}D ${pad(h)}H`
  if (h > 0) return `T${sign}${pad(h)}H ${pad(m)}M`
  return `T${sign}${pad(m)}M`
}

/**
 * Date-Time Group, military style: DDHHMM + zone + MON + YY.
 * Zone "J" (Juliet) is the military designator for observer local time.
 */
export function formatDTG(t: Dayjs | number): string {
  const d = typeof t === 'number' ? dayjs(t) : t
  return `${d.format('DDHHmm')}J ${d.format('MMM').toUpperCase()} ${d.format('YY')}`
}

export const PRECEDENCE: Record<AlertStage, string> = {
  'T-0': 'FLASH',
  'T-15': 'PRIORITY',
  DAY: 'ROUTINE',
}

/**
 * Month grid (ISO weeks, Monday first). Built from the 1st of the month so
 * setting the month never overflows (e.g. "Jan 31 → Feb" landing in March).
 */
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
