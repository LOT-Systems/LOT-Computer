/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, side-effect free.
 *
 * Storage model (all rows live in the Log table, so everything is logged):
 *   calendar_entry  — the scheduled item       { date, time?, text, entryType }
 *   calendar_status — lifecycle change          { entryId, status: done|cancelled|open }
 *   calendar_alert  — an alert that fired       { entryId, stage, dueAt }
 *
 * Entries are folded from these rows; the latest status row wins. Alert rows
 * double as the cross-device "already fired" ledger so an alert never fires
 * twice, even on another device.
 */

export type CalendarEntryType = 'note' | 'task' | 'call'
export type CalendarStatus = 'open' | 'done' | 'cancelled'
export type CalendarAlertStage = 'T-15' | 'T-0' | 'DAY'

export const CALENDAR_EVENTS = ['calendar_entry', 'calendar_status', 'calendar_alert'] as const

export type CalendarLogRow = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) or null = all-day
  text: string
  type: CalendarEntryType
  status: CalendarStatus
  createdAt: number
}

export type CalendarAlert = {
  key: string // `${entryId}:${stage}`
  entryId: string
  stage: CalendarAlertStage
  dueAt: number
  entry: CalendarEntry
}

const MIN = 60 * 1000
export const LEAD_MS = 15 * MIN // T-15 warning
export const T0_GRACE_MS = 30 * MIN // T-0 still fires if app opens up to 30m late
export const ALL_DAY_ALERT_HOUR = 9 // all-day entries alert at 09:00 local

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const TYPES: CalendarEntryType[] = ['note', 'task', 'call']

export function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function isValidTime(s: unknown): s is string {
  return typeof s === 'string' && TIME_RE.test(s)
}

/**
 * Normalise loose user input into HH:mm. Accepts "9", "930", "0930",
 * "9:30", "21.05". Returns null for empty input, undefined for invalid.
 */
export function parseTimeInput(raw: string): string | null | undefined {
  const s = raw.trim()
  if (!s) return null
  let h: number
  let m: number
  const sep = s.match(/^(\d{1,2})[:.](\d{2})$/)
  if (sep) {
    h = Number(sep[1])
    m = Number(sep[2])
  } else if (/^\d{1,4}$/.test(s)) {
    if (s.length <= 2) {
      h = Number(s)
      m = 0
    } else {
      h = Number(s.slice(0, s.length - 2))
      m = Number(s.slice(-2))
    }
  } else {
    return undefined
  }
  if (h > 23 || m > 59) return undefined
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function toMs(v: string | Date): number {
  return typeof v === 'string' ? new Date(v).getTime() : v.getTime()
}

/** Local wall-clock timestamp an entry is due. All-day → 09:00 local. */
export function entryDueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): number {
  const [y, mo, d] = entry.date.split('-').map(Number)
  if (entry.time) {
    const [h, mi] = entry.time.split(':').map(Number)
    return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
  }
  return new Date(y, mo - 1, d, ALL_DAY_ALERT_HOUR, 0, 0, 0).getTime()
}

/** End of the entry's day (local) — after this an open entry is "past". */
export function entryDayEnd(entry: Pick<CalendarEntry, 'date'>): number {
  const [y, mo, d] = entry.date.split('-').map(Number)
  return new Date(y, mo - 1, d, 23, 59, 59, 999).getTime()
}

export type FoldedCalendar = {
  entries: CalendarEntry[] // sorted by due time asc
  firedKeys: Set<string>
}

export function foldCalendar(rows: CalendarLogRow[]): FoldedCalendar {
  const entries = new Map<string, CalendarEntry>()
  const statuses = new Map<string, { status: CalendarStatus; at: number }>()
  const firedKeys = new Set<string>()

  for (const row of rows) {
    const md = row.metadata || {}
    if (row.event === 'calendar_entry') {
      const date = md.date
      const text = String(md.text || row.text || '').trim()
      if (!isValidDate(date) || !text) continue
      const type = TYPES.includes(md.entryType) ? md.entryType : 'note'
      entries.set(row.id, {
        id: row.id,
        date,
        time: isValidTime(md.time) ? md.time : null,
        text,
        type,
        status: 'open',
        createdAt: toMs(row.createdAt),
      })
    } else if (row.event === 'calendar_status') {
      const id = md.entryId
      const status = md.status as CalendarStatus
      if (typeof id !== 'string' || !['open', 'done', 'cancelled'].includes(status)) continue
      const at = toMs(row.createdAt)
      const prev = statuses.get(id)
      if (!prev || at >= prev.at) statuses.set(id, { status, at })
    } else if (row.event === 'calendar_alert') {
      if (typeof md.entryId === 'string' && typeof md.stage === 'string') {
        firedKeys.add(`${md.entryId}:${md.stage}`)
      }
    }
  }

  for (const [id, s] of statuses) {
    const e = entries.get(id)
    if (e) e.status = s.status
  }

  const list = [...entries.values()].sort(
    (a, b) => entryDueAt(a) - entryDueAt(b) || a.createdAt - b.createdAt
  )
  return { entries: list, firedKeys }
}

/**
 * Alerts due at `now` that have not fired yet. Timed entries get two
 * stages (T-15 warning, T-0 execute); all-day entries get one (DAY at 09:00).
 * Each stage has a window: outside it the stage is silently skipped so a
 * device waking up hours later doesn't replay stale alarms.
 */
export function dueAlerts(
  entries: CalendarEntry[],
  now: number,
  fired: Set<string>
): CalendarAlert[] {
  const out: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const dueAt = entryDueAt(entry)
    const push = (stage: CalendarAlertStage) => {
      const key = `${entry.id}:${stage}`
      if (!fired.has(key)) out.push({ key, entryId: entry.id, stage, dueAt, entry })
    }
    if (entry.time) {
      if (now >= dueAt - LEAD_MS && now < dueAt) push('T-15')
      else if (now >= dueAt && now <= dueAt + T0_GRACE_MS) push('T-0')
    } else if (now >= dueAt && now <= entryDayEnd(entry)) {
      push('DAY')
    }
  }
  return out
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const pad = (n: number) => String(n).padStart(2, '0')

/** Military date-time group, local zone: "021430L DEC 26" / all-day "02 DEC 26". */
export function formatDTG(entry: Pick<CalendarEntry, 'date' | 'time'>): string {
  const [y, mo, d] = entry.date.split('-').map(Number)
  const tail = `${MONTHS[mo - 1]} ${String(y).slice(-2)}`
  if (!entry.time) return `${pad(d)} ${tail}`
  return `${pad(d)}${entry.time.replace(':', '')}L ${tail}`
}

/**
 * Countdown label relative to `now`:
 *   T-3D · T-05:12 (h:mm) · T-00:04 · T+00:07 (overdue) · null when > 30 days.
 */
export function formatCountdown(dueAt: number, now: number): string | null {
  const diff = dueAt - now
  const abs = Math.abs(diff)
  if (abs > 30 * 24 * 60 * MIN) return null
  const sign = diff >= 0 ? '-' : '+'
  if (abs >= 24 * 60 * MIN) return `T${sign}${Math.floor(abs / (24 * 60 * MIN))}D`
  const totalMin = Math.floor(abs / MIN)
  return `T${sign}${pad(Math.floor(totalMin / 60))}:${pad(totalMin % 60)}`
}

export function stageLabel(stage: CalendarAlertStage): string {
  if (stage === 'T-15') return 'T-15 · STAND BY'
  if (stage === 'T-0') return 'T-0 · EXECUTE'
  return 'DAY · ON DECK'
}
