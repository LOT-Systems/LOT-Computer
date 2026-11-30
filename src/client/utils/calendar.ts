/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT·CAL — Calendar core.
 *
 * Pure, side-effect-free scheduling logic shared by CalendarWidget (planner UI)
 * and CalendarAlerts (global alert overlay). Everything here is derived from
 * the Log stream:
 *
 *   calendar_entry   — scheduled item   { date, time?, text, entryType }
 *   calendar_status  — lifecycle change { entryId, status: 'done' | 'cancelled' }
 *   calendar_alert   — alert fired      { entryId, stage, key, dueAt }
 *
 * The Log is the single source of truth, so alert de-duplication and entry
 * status survive reloads and sync across devices.
 */

import dayjs from '#client/utils/dayjs'
import type { Log } from '#shared/types'

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'

/**
 * Alert stages, mapped to NATO message precedence:
 *   D-DAY  ROUTINE   — all-day entry, morning of
 *   T-15   PRIORITY  — 15 minutes before a timed entry
 *   T-0    IMMEDIATE — timed entry is due now
 *   T+     FLASH     — timed entry was missed while LOT was closed
 */
export type AlertStage = 'D-DAY' | 'T-15' | 'T-0' | 'T+'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (24h) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type CalendarAlert = {
  key: string // `${entryId}:${stage}` — stable de-dup key
  entryId: string
  stage: AlertStage
  precedence: 'ROUTINE' | 'PRIORITY' | 'IMMEDIATE' | 'FLASH'
  dueAt: number // epoch ms of the entry (or 09:00 for all-day)
  entry: CalendarEntry
}

export const LEAD_MINUTES = 15
export const DAY_ALERT_HOUR = 9
/** T-0 stays "on time" for this long — background tabs tick only once a minute. */
export const T0_WINDOW_MINUTES = 5
/** A missed T-0 is still surfaced (as T+) if LOT reopens within this window. */
export const LATE_GRACE_MINUTES = 6 * 60

const PRECEDENCE: Record<AlertStage, CalendarAlert['precedence']> = {
  'D-DAY': 'ROUTINE',
  'T-15': 'PRIORITY',
  'T-0': 'IMMEDIATE',
  'T+': 'FLASH',
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * Accepts "1400", "14:00", "9:30", "930", "14" → "HH:mm". Returns null when
 * empty, undefined when invalid (so callers can distinguish the two).
 */
export function parseTimeInput(raw: string): string | null | undefined {
  const s = raw.trim().replace(/[hH.]/g, ':')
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

/** Epoch ms when the entry happens (all-day → DAY_ALERT_HOUR local). */
export function entryDueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): number {
  const [h, m] = entry.time ? entry.time.split(':').map(Number) : [DAY_ALERT_HOUR, 0]
  const [y, mo, d] = entry.date.split('-').map(Number)
  return new Date(y, mo - 1, d, h, m, 0, 0).getTime()
}

/** Build the entry list (with resolved status) from raw logs. */
export function buildEntries(logs: Log[]): CalendarEntry[] {
  // Latest status per entry wins (logs arrive newest-first, but don't rely on it).
  const statusById = new Map<string, { status: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const id = log.metadata?.entryId as string | undefined
    const status = log.metadata?.status as EntryStatus | undefined
    if (!id || !status) continue
    const at = new Date(log.createdAt).getTime()
    const prev = statusById.get(id)
    if (!prev || at >= prev.at) statusById.set(id, { status, at })
  }

  const entries: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date as string | undefined
    const text = ((log.metadata.text as string) || log.text || '').trim()
    if (!date || !DATE_RE.test(date) || !text) continue
    const rawTime = log.metadata.time as string | undefined
    const type = log.metadata.entryType as EntryType | undefined
    entries.push({
      id: log.id,
      date,
      time: rawTime && TIME_RE.test(rawTime) ? rawTime : null,
      text,
      type: type === 'task' || type === 'call' ? type : 'note',
      status: statusById.get(log.id)?.status || 'open',
      createdAt: new Date(log.createdAt).toISOString(),
    })
  }

  return entries.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day entries lead the day, then chronological.
  if (a.time !== b.time) {
    if (!a.time) return -1
    if (!b.time) return 1
    return a.time.localeCompare(b.time)
  }
  return a.createdAt.localeCompare(b.createdAt)
}

/** Alert keys already recorded in the Log (cross-device de-dup). */
export function firedAlertKeys(logs: Log[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event === 'calendar_alert' && log.metadata?.key) set.add(log.metadata.key as string)
  }
  return set
}

/**
 * Which alerts should fire right now. Only the most advanced stage per entry
 * is returned: if T-0 is due, a never-shown T-15 is superseded, not replayed.
 * Entries created after their own alert window are not alerted retroactively
 * (adding "call at 09:00" at 09:05 should not FLASH).
 */
export function dueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: number = Date.now()
): CalendarAlert[] {
  const out: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const dueAt = entryDueAt(entry)
    const createdAt = new Date(entry.createdAt).getTime()
    let stage: AlertStage | null = null

    if (entry.time) {
      if (createdAt > dueAt) continue // scheduled in the past — log only, no alert
      const lateMs = now - dueAt
      if (lateMs >= 0) {
        if (lateMs <= T0_WINDOW_MINUTES * 60_000) stage = 'T-0'
        else if (lateMs <= LATE_GRACE_MINUTES * 60_000) stage = 'T+'
      } else if (
        -lateMs <= LEAD_MINUTES * 60_000 &&
        createdAt < dueAt - LEAD_MINUTES * 60_000
      ) {
        stage = 'T-15'
      }
    } else {
      // All-day: once, from 09:00 until end of that day.
      const endOfDay = dayjs(entry.date).endOf('day').valueOf()
      if (createdAt < dueAt && now >= dueAt && now <= endOfDay) stage = 'D-DAY'
    }

    if (!stage) continue
    // A T-0 fired in-session supersedes a later T+ for the same entry.
    if (stage === 'T+' && fired.has(`${entry.id}:T-0`)) continue
    const key = `${entry.id}:${stage}`
    if (fired.has(key)) continue
    out.push({ key, entryId: entry.id, stage, precedence: PRECEDENCE[stage], dueAt, entry })
  }
  return out
}

/** Next open, timed-or-all-day entry that has not happened yet. */
export function nextEntry(entries: CalendarEntry[], now: number = Date.now()): CalendarEntry | null {
  const today = dayjs(now).format('YYYY-MM-DD')
  for (const e of entries) {
    if (e.status !== 'open') continue
    if (e.time ? entryDueAt(e) >= now : e.date >= today) return e
  }
  return null
}

/**
 * Military countdown: "T-2D 04H", "T-03:12", "T-00:04", "NOW", "T+00:22".
 * Hours:minutes inside a day, days+hours beyond.
 */
export function formatCountdown(dueAt: number, now: number = Date.now()): string {
  const diff = dueAt - now
  const abs = Math.abs(diff)
  if (abs < 60_000) return 'NOW'
  const sign = diff > 0 ? '-' : '+'
  const totalMin = Math.floor(abs / 60_000)
  const days = Math.floor(totalMin / 1440)
  const hours = Math.floor((totalMin % 1440) / 60)
  const mins = totalMin % 60
  if (days > 0) return `T${sign}${days}D ${String(hours).padStart(2, '0')}H`
  return `T${sign}${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

/**
 * Date-Time Group, military style, local zone (J = Juliet / local time):
 *   301400J NOV 26
 */
export function formatDTG(at: number): string {
  const d = dayjs(at)
  return `${d.format('DDHHmm')}J ${d.format('MMM').toUpperCase()} ${d.format('YY')}`
}

/** "1400" style 24h clock (no colon), or "ALL-DAY". */
export function formatClock(time: string | null): string {
  return time ? time.replace(':', '') : 'ALL-DAY'
}
