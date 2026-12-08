/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, dependency-free logic shared by client + server.
 *
 * Storage model (append-only, all in Log):
 *   calendar_entry  { date: 'YYYY-MM-DD', time?: 'HH:mm', text, entryType }
 *   calendar_status { entryId, status: 'done' | 'cancelled' | 'active' }
 *   calendar_alert  { entryId, stage: 'prep' | 'now' | 'day', key, late }
 *
 * The entry's identity is the id of its calendar_entry log. Status changes
 * are folded in createdAt order (latest wins). Alerts are idempotent: an
 * alert key that already exists in Log never fires again.
 */

export type CalendarEntryType = 'note' | 'task' | 'call'
export type CalendarStatus = 'active' | 'done' | 'cancelled'
export type CalendarAlertStage = 'prep' | 'now' | 'day'

export type CalendarEntry = {
  id: string
  date: string
  time: string | null
  text: string
  type: CalendarEntryType
  status: CalendarStatus
  createdAt: string
}

export type CalendarDueAlert = {
  key: string
  entry: CalendarEntry
  stage: CalendarAlertStage
  /** Epoch ms when this stage was scheduled to fire */
  firesAt: number
  /** Epoch ms of the entry itself */
  dueAt: number
  /** True when the alert fires well after its scheduled moment (offline / tab closed) */
  late: boolean
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export const CALENDAR_EVENTS = ['calendar_entry', 'calendar_status', 'calendar_alert'] as const
export const CALENDAR_ENTRY_TYPES: CalendarEntryType[] = ['note', 'task', 'call']

/** Minutes before a timed entry that the PREP alert fires */
export const PREP_LEAD_MIN = 15
/** Local hour at which an all-day entry fires its DAY alert */
export const ALL_DAY_ALERT_HOUR = 9
/** An alert older than this is considered stale and never fires */
const MAX_TIMED_GRACE_MS = 6 * 60 * 60 * 1000
/** An alert is "late" if it fires more than this after schedule */
const LATE_THRESHOLD_MS = 2 * 60 * 1000

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function isValidCalendarDate(date: unknown): date is string {
  if (typeof date !== 'string' || !DATE_RE.test(date)) return false
  const [y, m, d] = date.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function isValidCalendarTime(time: unknown): time is string {
  return typeof time === 'string' && TIME_RE.test(time)
}

/** Normalise loose user input ("9", "930", "9:30", "21.05") into HH:mm or null */
export function parseCalendarTime(input: string): string | null {
  const raw = (input || '').trim()
  if (!raw || !/^\d{1,2}([:.h]\d{0,2})?$|^\d{3,4}$/i.test(raw)) return null
  const digits = raw.replace(/[^\d]/g, '')
  let h: number
  let m: number
  if (/[:.h]/i.test(raw)) {
    const [hs, ms = '0'] = raw.split(/[:.h]/i)
    h = Number(hs)
    m = Number(ms || 0)
  } else if (digits.length <= 2) {
    h = Number(digits)
    m = 0
  } else if (digits.length <= 4) {
    h = Number(digits.slice(0, digits.length - 2))
    m = Number(digits.slice(-2))
  } else {
    return null
  }
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Sanitise calendar_entry metadata coming from a client. Returns null if invalid. */
export function sanitizeCalendarEntryMetadata(meta: any): Record<string, any> | null {
  if (!meta || typeof meta !== 'object') return null
  if (!isValidCalendarDate(meta.date)) return null
  const text = typeof meta.text === 'string' ? meta.text.trim().slice(0, 280) : ''
  if (!text) return null
  const entryType: CalendarEntryType = CALENDAR_ENTRY_TYPES.includes(meta.entryType)
    ? meta.entryType
    : 'note'
  const out: Record<string, any> = { date: meta.date, text, entryType }
  if (meta.time != null && meta.time !== '') {
    if (!isValidCalendarTime(meta.time)) return null
    out.time = meta.time
  }
  return out
}

/** Local epoch ms for a date + optional time (all-day → 00:00 local) */
export function calendarEntryTimestamp(date: string, time: string | null): number {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime()
}

function toIso(v: string | Date): string {
  return typeof v === 'string' ? v : v.toISOString()
}

/** Fold the append-only calendar logs into current entries + fired alert keys */
export function buildCalendarState(logs: LogLike[]): {
  entries: CalendarEntry[]
  firedAlertKeys: Set<string>
} {
  const sorted = [...logs].sort((a, b) => toIso(a.createdAt).localeCompare(toIso(b.createdAt)))
  const byId = new Map<string, CalendarEntry>()
  const firedAlertKeys = new Set<string>()

  for (const log of sorted) {
    const meta = log.metadata || {}
    if (log.event === 'calendar_entry') {
      const date = meta.date
      const text = (meta.text as string) || log.text || ''
      if (!isValidCalendarDate(date) || !text) continue
      byId.set(log.id, {
        id: log.id,
        date,
        time: isValidCalendarTime(meta.time) ? meta.time : null,
        text,
        type: CALENDAR_ENTRY_TYPES.includes(meta.entryType) ? meta.entryType : 'note',
        status: 'active',
        createdAt: toIso(log.createdAt),
      })
    } else if (log.event === 'calendar_status') {
      const entry = byId.get(meta.entryId)
      if (entry && ['active', 'done', 'cancelled'].includes(meta.status)) {
        entry.status = meta.status
      }
    } else if (log.event === 'calendar_alert') {
      if (typeof meta.key === 'string') firedAlertKeys.add(meta.key)
    }
  }

  const entries = [...byId.values()].sort(compareEntries)
  return { entries, firedAlertKeys }
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day entries lead the day, then chronological
  if (a.time === b.time) return a.createdAt.localeCompare(b.createdAt)
  if (!a.time) return -1
  if (!b.time) return 1
  return a.time.localeCompare(b.time)
}

export function alertKey(entryId: string, stage: CalendarAlertStage): string {
  return `${entryId}:${stage}`
}

/** Scheduled alert stages for an entry */
export function alertSchedule(entry: CalendarEntry): Array<{ stage: CalendarAlertStage; firesAt: number; expiresAt: number }> {
  if (!entry.time) {
    const dayStart = calendarEntryTimestamp(entry.date, null)
    return [{
      stage: 'day',
      firesAt: dayStart + ALL_DAY_ALERT_HOUR * 60 * 60 * 1000,
      expiresAt: dayStart + 24 * 60 * 60 * 1000,
    }]
  }
  const due = calendarEntryTimestamp(entry.date, entry.time)
  return [
    { stage: 'prep', firesAt: due - PREP_LEAD_MIN * 60 * 1000, expiresAt: due },
    { stage: 'now', firesAt: due, expiresAt: due + MAX_TIMED_GRACE_MS },
  ]
}

/**
 * Alerts that should fire right now. Notes never alert; done/cancelled
 * entries never alert; stages already fired (in Log or locally) are skipped.
 * When several stages of the same entry are pending, only the latest fires.
 */
export function computeDueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: number
): CalendarDueAlert[] {
  const out: CalendarDueAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'active' || entry.type === 'note') continue
    const pending = alertSchedule(entry).filter(
      s => now >= s.firesAt && now < s.expiresAt && !fired.has(alertKey(entry.id, s.stage))
    )
    if (pending.length === 0) continue
    const s = pending[pending.length - 1]
    const dueAt = calendarEntryTimestamp(entry.date, entry.time)
    out.push({
      key: alertKey(entry.id, s.stage),
      entry,
      stage: s.stage,
      firesAt: s.firesAt,
      dueAt,
      late: now - s.firesAt > LATE_THRESHOLD_MS,
    })
  }
  return out.sort((a, b) => a.dueAt - b.dueAt)
}

/** Next moment (epoch ms) any alert is scheduled, or null */
export function nextAlertAt(entries: CalendarEntry[], fired: Set<string>, now: number): number | null {
  let best: number | null = null
  for (const entry of entries) {
    if (entry.status !== 'active' || entry.type === 'note') continue
    for (const s of alertSchedule(entry)) {
      if (s.firesAt <= now || fired.has(alertKey(entry.id, s.stage))) continue
      if (best === null || s.firesAt < best) best = s.firesAt
    }
  }
  return best
}

/** Active entries from today onward (today's past timed entries included) */
export function upcomingEntries(entries: CalendarEntry[], today: string): CalendarEntry[] {
  return entries.filter(e => e.status === 'active' && e.date >= today)
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * Military date-time group in local time: DDHHMMJ MON YY
 * (zone letter J "Juliet" = observer's local time).
 */
export function formatDTG(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}J ${MONTHS[d.getMonth()]} ${pad2(d.getFullYear() % 100)}`
}

/** T-minus / T-plus countdown: T-01:04:09, T+00:02:11, T-3D 04:00 */
export function formatCountdown(deltaMs: number): string {
  const sign = deltaMs >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(deltaMs) / 1000)
  const days = Math.floor(s / 86400)
  s -= days * 86400
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (days > 0) return `T${sign}${days}D ${pad2(h)}:${pad2(m)}`
  return `T${sign}${pad2(h)}:${pad2(m)}:${pad2(sec)}`
}

export const STAGE_LABEL: Record<CalendarAlertStage, string> = {
  prep: 'PREP',
  now: 'EXECUTE',
  day: 'OPS DAY',
}

/** Log line written when an alert fires */
export function alertLogText(alert: CalendarDueAlert): string {
  const when = alert.entry.time ? ` ${alert.entry.time}` : ''
  return `[ALERT] ${STAGE_LABEL[alert.stage]} // ${alert.entry.type.toUpperCase()}: ${alert.entry.text} (${alert.entry.date}${when})${alert.late ? ' — LATE' : ''}`
}
