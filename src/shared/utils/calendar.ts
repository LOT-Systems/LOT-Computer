/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, dependency-free logic shared by server (validation)
 * and client (alert scheduling, formatting). All date math is LOCAL time:
 * an entry dated 2026-12-17 14:30 means 14:30 on the wall clock of the
 * device evaluating it.
 */

export type CalendarEntryType = 'note' | 'task' | 'call'
export type CalendarEntryStatus = 'open' | 'done' | 'cancelled'
export type CalendarAlertStage = 'T-15' | 'T-0' | 'D-0'

export const CALENDAR_ENTRY_TYPES: CalendarEntryType[] = ['note', 'task', 'call']
export const CALENDAR_STATUSES: CalendarEntryStatus[] = ['open', 'done', 'cancelled']
export const CALENDAR_ALERT_STAGES: CalendarAlertStage[] = ['T-15', 'T-0', 'D-0']
export const CALENDAR_MAX_TEXT = 280

/** Hour (local) at which an all-day entry raises its D-0 alert. */
export const CALENDAR_DAY_ALERT_HOUR = 8

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD
  time: string | null // HH:mm (24h) or null for all-day
  text: string
  entryType: CalendarEntryType
  status: CalendarEntryStatus
  alerts: CalendarAlertStage[] // stages already logged server-side
  createdAt: string
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

export function isValidCalendarDate(s: unknown): s is string {
  if (typeof s !== 'string') return false
  const m = DATE_RE.exec(s)
  if (!m) return false
  const y = +m[1], mo = +m[2], d = +m[3]
  if (y < 1970 || y > 2200 || mo < 1 || mo > 12 || d < 1) return false
  const dim = new Date(y, mo, 0).getDate()
  return d <= dim
}

export function isValidCalendarTime(s: unknown): s is string {
  return typeof s === 'string' && TIME_RE.test(s)
}

/**
 * Accepts loose user input ("9", "930", "9:30", "0930", "14.30") and
 * normalizes to HH:mm. Returns null for empty input, undefined if invalid.
 */
export function normalizeCalendarTime(raw: string): string | null | undefined {
  const s = (raw || '').trim().replace(/[.\s]/g, ':')
  if (!s) return null
  let h: number, m: number
  if (/^\d{1,2}$/.test(s)) {
    h = +s; m = 0
  } else if (/^\d{3,4}$/.test(s)) {
    h = +s.slice(0, s.length - 2); m = +s.slice(-2)
  } else {
    const mm = /^(\d{1,2}):(\d{2})$/.exec(s)
    if (!mm) return undefined
    h = +mm[1]; m = +mm[2]
  }
  if (h > 23 || m > 59) return undefined
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Local Date for an entry: its time, or 00:00 for all-day entries. */
export function entryDate(date: string, time: string | null): Date {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0)
}

type StageWindow = { stage: CalendarAlertStage; from: number; until: number }

/**
 * Alert windows for an entry. A stage fires once `now` enters [from, until).
 * Windows are bounded so a device that wakes up hours later does not
 * replay stale alerts — it only shows what is still actionable.
 */
export function alertWindows(entry: Pick<CalendarEntry, 'date' | 'time'>): StageWindow[] {
  if (entry.time) {
    const at = entryDate(entry.date, entry.time).getTime()
    return [
      { stage: 'T-15', from: at - 15 * 60_000, until: at },
      { stage: 'T-0', from: at, until: at + 30 * 60_000 },
    ]
  }
  const start = entryDate(entry.date, null)
  const from = new Date(start)
  from.setHours(CALENDAR_DAY_ALERT_HOUR)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return [{ stage: 'D-0', from: from.getTime(), until: end.getTime() }]
}

/** Returns the single most relevant due stage per entry (latest window wins). */
export function dueAlerts(
  entries: CalendarEntry[],
  now: number,
  seen: (entryId: string, stage: CalendarAlertStage) => boolean
): Array<{ entry: CalendarEntry; stage: CalendarAlertStage }> {
  const out: Array<{ entry: CalendarEntry; stage: CalendarAlertStage }> = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const windows = alertWindows(entry).filter(w => now >= w.from && now < w.until)
    const w = windows[windows.length - 1]
    if (!w) continue
    if (seen(entry.id, w.stage)) continue
    out.push({ entry, stage: w.stage })
  }
  return out
}

/** Upcoming = open, and not yet past (timed: < T+30m; all-day: through end of day). */
export function isUpcoming(entry: CalendarEntry, now: number): boolean {
  if (entry.status !== 'open') return false
  const ws = alertWindows(entry)
  return now < ws[ws.length - 1].until
}

export function sortEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // All-day entries lead their day, then chronological
  if (a.time === b.time) return a.createdAt < b.createdAt ? -1 : 1
  if (!a.time) return -1
  if (!b.time) return 1
  return a.time < b.time ? -1 : 1
}

/** "14:30" → "1430" */
export function milTime(time: string | null): string {
  return time ? time.replace(':', '') : 'ALL-DAY'
}

/** "2026-12-17" → "17 DEC 2026" */
export function milDate(date: string): string {
  const [y, mo, d] = date.split('-').map(Number)
  return `${String(d).padStart(2, '0')} ${MONTHS[mo - 1]} ${y}`
}

/** Signed countdown to target: "T-00:14:32" before, "T+00:02:10" after. */
export function countdown(targetMs: number, now: number): string {
  const diff = targetMs - now
  const sign = diff >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(diff) / 1000)
  const h = Math.floor(s / 3600); s -= h * 3600
  const m = Math.floor(s / 60); s -= m * 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return `T${sign}${pad(h)}:${pad(m)}:${pad(s)}`
}

export function alertHeadline(stage: CalendarAlertStage): string {
  switch (stage) {
    case 'T-15': return 'T-15 · STAND BY'
    case 'T-0': return 'T-0 · EXECUTE'
    case 'D-0': return 'D-DAY · ON DECK'
  }
}

/** Plain-text line written into the Log for an alert. */
export function alertLogText(entry: Pick<CalendarEntry, 'date' | 'time' | 'text' | 'entryType'>, stage: CalendarAlertStage): string {
  return `[CAL//ALERT] ${stage} ${entry.entryType.toUpperCase()}: ${entry.text} — ${milTime(entry.time)} ${milDate(entry.date)}`
}

/** Parse a raw log row (calendar_entry) into a CalendarEntry, or null if malformed. */
export function entryFromLog(log: {
  id: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}): CalendarEntry | null {
  const md = log.metadata || {}
  const date = md.date
  const text = (md.text || log.text || '').toString()
  if (!isValidCalendarDate(date) || !text) return null
  const entryType: CalendarEntryType = CALENDAR_ENTRY_TYPES.includes(md.entryType) ? md.entryType : 'note'
  const status: CalendarEntryStatus = CALENDAR_STATUSES.includes(md.status) ? md.status : 'open'
  const alerts = Array.isArray(md.alerts)
    ? (md.alerts as any[]).filter((s): s is CalendarAlertStage => CALENDAR_ALERT_STAGES.includes(s))
    : []
  return {
    id: log.id,
    date,
    time: isValidCalendarTime(md.time) ? md.time : null,
    text,
    entryType,
    status,
    alerts,
    createdAt: new Date(log.createdAt).toISOString(),
  }
}
