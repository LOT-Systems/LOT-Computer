/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, side-effect-free logic shared by the Calendar widget
 * and the global alert engine.
 *
 * Storage model (event-sourced on top of the Log table, no schema change):
 *   calendar_entry  metadata { date: 'YYYY-MM-DD', text, entryType, time?: 'HH:mm' }
 *   calendar_alert  metadata { entryId, phase, date, time?, entryType, text }
 *     phase ∈ 'T-15' | 'T-0' | 'DAY'      → an alert that fired (dedupe across devices)
 *     phase ∈ 'DONE' | 'CANCEL'           → a status change for the entry
 *
 * All dates/times are wall-clock values interpreted in the viewer's local zone.
 */

import type { Log } from '#shared/types'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancel'
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'
export type StatusPhase = 'DONE' | 'CANCEL'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']
export const ALERT_LEAD_MIN = 15
/** T-0 alert stays deliverable this long after start (app opened late). */
export const ALERT_GRACE_MIN = 30
/** All-day entries alert from this local hour on their date. */
export const DAY_ALERT_HOUR = 8

export type CalendarEntry = {
  id: string
  date: string
  time: string | null
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type DueAlert = {
  key: string
  entryId: string
  phase: AlertPhase
  entry: CalendarEntry
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidTime(t: unknown): t is string {
  return typeof t === 'string' && TIME_RE.test(t)
}

export function isValidDate(d: unknown): d is string {
  if (typeof d !== 'string' || !DATE_RE.test(d)) return false
  const [y, m, day] = d.split('-').map(Number)
  const dt = new Date(y, m - 1, day)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === day
}

export function alertKey(entryId: string, phase: AlertPhase): string {
  return `${entryId}:${phase}`
}

/** Local Date for an entry's start (all-day entries → DAY_ALERT_HOUR). */
export function entryStart(entry: Pick<CalendarEntry, 'date' | 'time'>): Date {
  const [y, m, d] = entry.date.split('-').map(Number)
  if (entry.time) {
    const [hh, mm] = entry.time.split(':').map(Number)
    return new Date(y, m - 1, d, hh, mm, 0, 0)
  }
  return new Date(y, m - 1, d, DAY_ALERT_HOUR, 0, 0, 0)
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // all-day first, then by time, then by creation
  const at = a.time ?? ''
  const bt = b.time ?? ''
  if (at !== bt) return at < bt ? -1 : 1
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

/**
 * Fold calendar_entry + calendar_alert logs into entries with status, and
 * collect the set of alert keys that already fired (from any device).
 */
export function buildCalendarState(logs: Log[]): {
  entries: CalendarEntry[]
  firedKeys: Set<string>
} {
  const statusById = new Map<string, { status: EntryStatus; at: string }>()
  const firedKeys = new Set<string>()

  for (const log of logs) {
    if (log.event !== 'calendar_alert' || !log.metadata) continue
    const entryId = log.metadata.entryId as string | undefined
    const phase = log.metadata.phase as string | undefined
    if (!entryId || !phase) continue
    const at = String(log.createdAt)
    if (phase === 'DONE' || phase === 'CANCEL') {
      const prev = statusById.get(entryId)
      if (!prev || prev.at <= at) {
        statusById.set(entryId, { status: phase === 'DONE' ? 'done' : 'cancel', at })
      }
    } else if (phase === 'T-15' || phase === 'T-0' || phase === 'DAY') {
      firedKeys.add(alertKey(entryId, phase))
    }
  }

  const entries: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date
    if (!isValidDate(date)) continue
    const text = String(log.metadata.text || log.text || '').trim()
    if (!text) continue
    const rawType = log.metadata.entryType
    const type: EntryType = ENTRY_TYPES.includes(rawType) ? rawType : 'note'
    const time = isValidTime(log.metadata.time) ? log.metadata.time : null
    entries.push({
      id: log.id,
      date,
      time,
      text,
      type,
      status: statusById.get(log.id)?.status ?? 'open',
      createdAt: String(log.createdAt),
    })
  }

  entries.sort(compareEntries)
  return { entries, firedKeys }
}

/**
 * Which alert (at most one per entry) is due right now and not yet fired.
 * If the app was closed through T-15 and opened at T-0, only T-0 fires.
 */
export function computeDueAlerts(
  entries: CalendarEntry[],
  now: Date,
  fired: Set<string>
): DueAlert[] {
  const due: DueAlert[] = []
  const nowMs = now.getTime()
  const todayKey = toDateKey(now)

  for (const entry of entries) {
    if (entry.status !== 'open') continue

    if (!entry.time) {
      if (entry.date !== todayKey) continue
      if (nowMs < entryStart(entry).getTime()) continue
      const key = alertKey(entry.id, 'DAY')
      if (!fired.has(key)) due.push({ key, entryId: entry.id, phase: 'DAY', entry })
      continue
    }

    const startMs = entryStart(entry).getTime()
    const leadMs = startMs - ALERT_LEAD_MIN * 60_000
    const graceMs = startMs + ALERT_GRACE_MIN * 60_000

    if (nowMs >= startMs && nowMs <= graceMs) {
      const key = alertKey(entry.id, 'T-0')
      if (!fired.has(key)) due.push({ key, entryId: entry.id, phase: 'T-0', entry })
    } else if (nowMs >= leadMs && nowMs < startMs) {
      const key = alertKey(entry.id, 'T-15')
      if (!fired.has(key) && !fired.has(alertKey(entry.id, 'T-0'))) {
        due.push({ key, entryId: entry.id, phase: 'T-15', entry })
      }
    }
  }

  return due
}

/** Signed countdown in military style: T-02:14 (h:mm) / T-14:05 (m:ss under 1h) / T+00:03. */
export function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs
  const sign = diff >= 0 ? '-' : '+'
  const abs = Math.abs(diff)
  const totalSec = Math.floor(abs / 1000)
  if (totalSec >= 3600) {
    const h = Math.floor(totalSec / 3600)
    const m = Math.floor((totalSec % 3600) / 60)
    return `T${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `T${sign}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 24h → military hhmm with local marker, e.g. "1430L". */
export function militaryTime(time: string | null): string {
  if (!time) return 'ALL-DAY'
  return `${time.replace(':', '')}L`
}

/** Next open timed entry that has not started yet. */
export function nextTimedEntry(entries: CalendarEntry[], now: Date): CalendarEntry | null {
  const nowMs = now.getTime()
  for (const e of entries) {
    if (e.status !== 'open' || !e.time) continue
    if (entryStart(e).getTime() > nowMs) return e
  }
  return null
}

/** Log text for a fired alert. */
export function alertLogText(phase: AlertPhase, entry: CalendarEntry): string {
  return `[CAL·ALERT] ${phase} · ${entry.type.toUpperCase()} · ${militaryTime(entry.time)} · ${entry.text}`
}

/** Log text for a status change. */
export function statusLogText(phase: StatusPhase, entry: CalendarEntry): string {
  return `[CAL·${phase}] ${entry.type.toUpperCase()} · ${entry.date} ${militaryTime(entry.time)} · ${entry.text}`
}

/**
 * Month grid, Monday-first, 5–6 weeks. Built from date parts so that
 * "today is the 31st" never overflows a 30-day month (dayjs().month(n) bug).
 */
export function getMonthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const isoOffset = (first.getDay() + 6) % 7
  const cells = isoOffset + daysInMonth
  const weekCount = Math.max(5, Math.ceil(cells / 7))
  const weeks: Date[][] = []
  for (let w = 0; w < weekCount; w++) {
    const week: Date[] = []
    for (let d = 0; d < 7; d++) {
      week.push(new Date(year, month, 1 - isoOffset + w * 7 + d))
    }
    weeks.push(week)
  }
  return weeks
}
