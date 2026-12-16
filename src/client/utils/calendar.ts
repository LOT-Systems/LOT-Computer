/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure functions, no React.
 *
 * Every calendar fact lives in the Log as an event:
 *   calendar_entry   — an entry was scheduled            (metadata: date, time?, text, entryType)
 *   calendar_update  — an entry was closed out           (metadata: ref, action: 'complete' | 'scrub')
 *   calendar_alert   — a notification fired for an entry (metadata: ref, stage)
 *
 * The widget state is a fold over those events, so it survives reloads,
 * syncs across devices, and every alert leaves an auditable trace in the Log.
 * All dates and times are operator-local wall clock ("L" — Lima zone).
 */

import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'complete' | 'scrub'
export type AlertStage = 'T-15' | 'T-0' | 'DAY'
export type Precedence = 'FLASH' | 'IMMEDIATE' | 'PRIORITY'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (24h) or null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type CalendarAlert = {
  key: string // `${entryId}:${stage}`
  entryId: string
  stage: AlertStage
  precedence: Precedence
  dueAt: number // epoch ms
  entry: CalendarEntry
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: Date | string
}

export const CALENDAR_EVENTS = ['calendar_entry', 'calendar_update', 'calendar_alert'] as const

/** Lead time for the pre-alert on timed entries. */
export const LEAD_MINUTES = 15
/** All-day entries alert at 09:00 local on the day. */
export const DAY_ALERT_HOUR = 9
/** Alerts older than this are considered stale and are silently dropped. */
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000
/** How far back unfinished tasks stay visible as OVERDUE. */
export const OVERDUE_WINDOW_DAYS = 7

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const pad = (n: number) => String(n).padStart(2, '0')

// ─── Time formatting ─────────────────────────────────────────────────────────

/** Date-Time Group, military style: DDHHMML MON YY → "161430L DEC 26". */
export function formatDTG(input: Date | number | Dayjs): string {
  const d = dayjs(input as any)
  return `${pad(d.date())}${pad(d.hour())}${pad(d.minute())}L ${MONTHS[d.month()]} ${String(d.year()).slice(-2)}`
}

/** "1430" from "14:30". */
export function formatHHMM(time: string | null): string {
  return time ? time.replace(':', '') : ''
}

/**
 * Parse operator time input. Accepts "1430", "14:30", "930", "9:30", "9".
 * Returns normalised "HH:mm" or null when empty/invalid.
 */
export function parseTimeInput(raw: string): string | null {
  const s = raw.trim().replace(/[^0-9:]/g, '')
  if (!s) return null
  let h: number
  let m: number
  if (s.includes(':')) {
    const [a, b = '0'] = s.split(':')
    h = Number(a)
    m = Number(b)
  } else if (s.length <= 2) {
    h = Number(s)
    m = 0
  } else if (s.length === 3 || s.length === 4) {
    h = Number(s.slice(0, s.length - 2))
    m = Number(s.slice(-2))
  } else {
    return null
  }
  if (!Number.isInteger(h) || !Number.isInteger(m)) return null
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return `${pad(h)}:${pad(m)}`
}

/** Countdown "T-02:14:05" / "T-3D 04:10" ; "T+00:05:00" once passed. */
export function formatCountdown(ms: number): string {
  const sign = ms >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(ms) / 1000)
  const days = Math.floor(s / 86400)
  s -= days * 86400
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  if (days > 0) return `T${sign}${days}D ${pad(h)}:${pad(m)}`
  return `T${sign}${pad(h)}:${pad(m)}:${pad(s)}`
}

/** Epoch ms of the entry's moment (all-day entries → start of day). */
export function entryMoment(entry: Pick<CalendarEntry, 'date' | 'time'>): number {
  const [y, mo, d] = entry.date.split('-').map(Number)
  const [h, mi] = entry.time ? entry.time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
}

// ─── Fold the Log into calendar state ────────────────────────────────────────

export function buildCalendarState(logs: LogLike[]): {
  entries: CalendarEntry[]
  firedAlerts: Set<string>
} {
  const byId = new Map<string, CalendarEntry>()
  const updates: { ref: string; action: EntryStatus; at: number }[] = []
  const firedAlerts = new Set<string>()

  for (const log of logs) {
    const md = log.metadata || {}
    if (log.event === 'calendar_entry') {
      const date = typeof md.date === 'string' ? md.date : ''
      const text = (typeof md.text === 'string' && md.text) || ''
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !text) continue
      const time = typeof md.time === 'string' ? parseTimeInput(md.time) : null
      const type: EntryType = ['note', 'task', 'call'].includes(md.entryType) ? md.entryType : 'note'
      byId.set(log.id, {
        id: log.id,
        date,
        time,
        text,
        type,
        status: 'open',
        createdAt: new Date(log.createdAt as any).toISOString(),
      })
    } else if (log.event === 'calendar_update') {
      if (typeof md.ref === 'string' && (md.action === 'complete' || md.action === 'scrub' || md.action === 'open')) {
        updates.push({ ref: md.ref, action: md.action, at: new Date(log.createdAt as any).getTime() })
      }
    } else if (log.event === 'calendar_alert') {
      if (typeof md.ref === 'string' && typeof md.stage === 'string') {
        firedAlerts.add(`${md.ref}:${md.stage}`)
      }
    }
  }

  // Apply status changes in chronological order — last write wins.
  updates.sort((a, b) => a.at - b.at)
  for (const u of updates) {
    const e = byId.get(u.ref)
    if (e) e.status = u.action
  }

  const entries = Array.from(byId.values()).sort(compareEntries)
  return { entries, firedAlerts }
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

// ─── Agenda ──────────────────────────────────────────────────────────────────

/**
 * Upcoming open entries (today onward, timed entries that already passed today
 * are kept until the day ends) plus unfinished tasks from the last week flagged overdue.
 */
export function buildAgenda(entries: CalendarEntry[], now: number, limit = 10) {
  const today = dayjs(now).format('YYYY-MM-DD')
  const overdueFrom = dayjs(now).subtract(OVERDUE_WINDOW_DAYS, 'day').format('YYYY-MM-DD')
  const overdue = entries.filter(
    e => e.status === 'open' && e.type === 'task' && e.date < today && e.date >= overdueFrom
  )
  const upcoming = entries.filter(e => e.status === 'open' && e.date >= today).slice(0, limit)
  return { overdue, upcoming }
}

/** Next open timed entry still in the future — drives the T-minus ticker. */
export function nextTimedEntry(entries: CalendarEntry[], now: number): CalendarEntry | null {
  let best: CalendarEntry | null = null
  let bestAt = Infinity
  for (const e of entries) {
    if (e.status !== 'open' || !e.time) continue
    const at = entryMoment(e)
    if (at > now && at < bestAt) {
      best = e
      bestAt = at
    }
  }
  return best
}

// ─── Alerts ──────────────────────────────────────────────────────────────────

export function alertSchedule(entry: CalendarEntry): { stage: AlertStage; dueAt: number; precedence: Precedence }[] {
  const at = entryMoment(entry)
  if (entry.time) {
    return [
      { stage: 'T-15', dueAt: at - LEAD_MINUTES * 60 * 1000, precedence: 'IMMEDIATE' },
      { stage: 'T-0', dueAt: at, precedence: 'FLASH' },
    ]
  }
  return [{ stage: 'DAY', dueAt: at + DAY_ALERT_HOUR * 60 * 60 * 1000, precedence: 'PRIORITY' }]
}

/**
 * Alerts that are due now and have not fired yet.
 * - Only open entries alert.
 * - Stale alerts (> STALE_AFTER_MS late) are dropped, never replayed as a storm.
 * - If T-0 is due, the T-15 pre-alert for the same entry is suppressed.
 */
export function dueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: number
): CalendarAlert[] {
  const out: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const stages = alertSchedule(entry).filter(s => s.dueAt <= now && now - s.dueAt <= STALE_AFTER_MS)
    if (stages.length === 0) continue
    const latest = stages[stages.length - 1]
    const key = `${entry.id}:${latest.stage}`
    if (fired.has(key)) continue
    out.push({ key, entryId: entry.id, stage: latest.stage, precedence: latest.precedence, dueAt: latest.dueAt, entry })
  }
  return out.sort((a, b) => a.dueAt - b.dueAt)
}

/** Earliest future alert moment — lets the widget sleep until it matters. */
export function nextAlertAt(entries: CalendarEntry[], fired: Set<string>, now: number): number | null {
  let best: number | null = null
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    for (const s of alertSchedule(entry)) {
      if (s.dueAt <= now || fired.has(`${entry.id}:${s.stage}`)) continue
      if (best === null || s.dueAt < best) best = s.dueAt
    }
  }
  return best
}

/** One-line log text for an alert: "FLASH · CALL · Dentist · 1430L · T-0". */
export function alertLogText(alert: CalendarAlert): string {
  const e = alert.entry
  const when = e.time ? `${formatHHMM(e.time)}L` : 'ALL DAY'
  return `[ALERT] ${alert.precedence} · ${e.type.toUpperCase()} · ${e.text} · ${when} · ${alert.stage}`
}

// ─── Month grid ──────────────────────────────────────────────────────────────

/** ISO-week (Mon-first) grid for a month, 5–6 rows. Safe against day overflow (e.g. Jan 31 → Feb). */
export function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs(new Date(year, month, 1))
  const last = first.endOf('month')
  const isoOffset = first.day() === 0 ? 6 : first.day() - 1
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
