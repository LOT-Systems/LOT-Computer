/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, dependency-free logic shared by CalendarWidget
 * and CalendarAlerts. No React, no dayjs: everything here is plain Date math
 * so it can be unit-checked in isolation.
 *
 * Data model (all persisted as Log rows):
 *   calendar_entry  — metadata { date: 'YYYY-MM-DD', time?: 'HH:mm', at?: ISO, text, entryType }
 *   calendar_status — metadata { entryId, status: 'done' | 'cancelled', text, date, time? }
 *   calendar_alert  — metadata { entryId, stage: 'day' | 't15' | 't0', text, date, time?, dtg }
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 'day' | 't15' | 't0'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local at creation)
  time: string | null // HH:mm (local at creation)
  at: number | null // absolute ms epoch for timed entries
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: number
}

export type CalendarLogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export const DAY_ALERT_HOUR = 8 // all-day entries alert at 08:00 local
export const T15_MS = 15 * 60 * 1000
export const T0_GRACE_MS = 60 * 60 * 1000 // T-0 still fires up to 60 min late
export const ALERT_STAGES: AlertStage[] = ['day', 't15', 't0']

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const pad2 = (n: number) => String(n).padStart(2, '0')

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** Parse YYYY-MM-DD (+ optional HH:mm) as LOCAL time. Never via Date(string) — that is UTC. */
export function parseLocal(date: string, time?: string | null): Date | null {
  if (!DATE_RE.test(date)) return null
  const [y, m, d] = date.split('-').map(Number)
  let hh = 0
  let mm = 0
  if (time) {
    if (!TIME_RE.test(time)) return null
    ;[hh, mm] = time.split(':').map(Number)
  }
  const out = new Date(y, m - 1, d, hh, mm, 0, 0)
  // Reject overflow like 2026-02-31
  if (out.getFullYear() !== y || out.getMonth() !== m - 1 || out.getDate() !== d) return null
  return out
}

export function isValidTime(t: string): boolean {
  return TIME_RE.test(t)
}

/** Month grid, ISO weeks (Mon first). Safe against month overflow (e.g. viewing Feb on Jan 31). */
export function getMonthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  const isoDay = (first.getDay() + 6) % 7
  const cursor = new Date(year, month, 1 - isoDay)
  const weeks: Date[][] = []
  while (weeks.length < 6) {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    weeks.push(week)
    if (cursor > last && weeks.length >= 5) break
  }
  return weeks
}

const ms = (v: string | Date) => (v instanceof Date ? v.getTime() : new Date(v).getTime())

/** Build entries from raw calendar logs; latest calendar_status per entry wins. */
export function buildEntries(logs: CalendarLogLike[]): CalendarEntry[] {
  const statusById = new Map<string, { status: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const entryId = log.metadata?.entryId
    const status = log.metadata?.status
    if (!entryId || (status !== 'done' && status !== 'cancelled' && status !== 'open')) continue
    const at = ms(log.createdAt)
    const prev = statusById.get(entryId)
    if (!prev || at >= prev.at) statusById.set(entryId, { status, at })
  }

  const entries: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date
    const text = String(log.metadata.text || log.text || '').trim()
    if (typeof date !== 'string' || !DATE_RE.test(date) || !text) continue
    const time = typeof log.metadata.time === 'string' && TIME_RE.test(log.metadata.time)
      ? log.metadata.time
      : null
    let at: number | null = null
    if (time) {
      const iso = typeof log.metadata.at === 'string' ? Date.parse(log.metadata.at) : NaN
      at = Number.isFinite(iso) ? iso : parseLocal(date, time)?.getTime() ?? null
    }
    const type: EntryType = ENTRY_TYPES.includes(log.metadata.entryType)
      ? log.metadata.entryType
      : 'note'
    entries.push({
      id: log.id,
      date,
      time,
      at,
      text,
      type,
      status: statusById.get(log.id)?.status ?? 'open',
      createdAt: ms(log.createdAt),
    })
  }
  return entries.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // All-day entries first within a day, then by time
  if (a.time !== b.time) {
    if (a.time === null) return -1
    if (b.time === null) return 1
    return a.time < b.time ? -1 : 1
  }
  return a.createdAt - b.createdAt
}

/** Open entries from today onward. Timed entries today drop off 60 min after their time. */
export function getUpcoming(entries: CalendarEntry[], now: Date, limit = 10): CalendarEntry[] {
  const todayKey = toDateKey(now)
  const t = now.getTime()
  return entries
    .filter((e) => e.status === 'open' && e.date >= todayKey)
    .filter((e) => e.at === null || e.date > todayKey || e.at + T0_GRACE_MS > t)
    .slice(0, limit)
}

/** The next timed (or all-day today/future) open entry used for the live T-minus readout. */
export function getNextEvent(entries: CalendarEntry[], now: Date): CalendarEntry | null {
  const t = now.getTime()
  const timed = entries
    .filter((e) => e.status === 'open' && e.at !== null && e.at > t)
    .sort((a, b) => (a.at as number) - (b.at as number))
  return timed[0] ?? null
}

/** When a stage opens and closes for an entry, or null if the stage doesn't apply. */
export function stageWindow(e: CalendarEntry, stage: AlertStage): [number, number] | null {
  if (stage === 'day') {
    if (e.at !== null) return null
    const open = parseLocal(e.date, `${pad2(DAY_ALERT_HOUR)}:00`)
    const close = parseLocal(e.date, '23:59')
    if (!open || !close) return null
    return [open.getTime(), close.getTime() + 60_000]
  }
  if (e.at === null) return null
  if (stage === 't15') return [e.at - T15_MS, e.at]
  return [e.at, e.at + T0_GRACE_MS]
}

export const alertKey = (entryId: string, stage: AlertStage) => `${entryId}:${stage}`

/**
 * Alerts due right now that haven't been fired. At most one stage per entry —
 * the most advanced one — so a late page load never double-fires T-15 and T-0.
 */
export function getDueAlerts(
  entries: CalendarEntry[],
  now: Date,
  fired: Set<string>
): { entry: CalendarEntry; stage: AlertStage }[] {
  const t = now.getTime()
  const due: { entry: CalendarEntry; stage: AlertStage }[] = []
  for (const e of entries) {
    if (e.status !== 'open') continue
    for (const stage of ['t0', 't15', 'day'] as AlertStage[]) {
      const w = stageWindow(e, stage)
      if (!w) continue
      if (t < w[0] || t >= w[1]) continue
      // Most advanced stage in window wins; if already fired, nothing else for this entry.
      if (!fired.has(alertKey(e.id, stage))) due.push({ entry: e, stage })
      break
    }
  }
  return due
}

/** Collect fired alert keys from calendar_alert logs. */
export function firedFromLogs(logs: CalendarLogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const { entryId, stage } = log.metadata || {}
    if (entryId && ALERT_STAGES.includes(stage)) set.add(alertKey(entryId, stage))
  }
  return set
}

// ── Military formatting ─────────────────────────────────────────────────────

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** Date-Time Group, local zone "J" (Juliet): 091400J DEC 26 */
export function formatDTG(d: Date): string {
  return `${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}J ${MONTHS[d.getMonth()]} ${pad2(d.getFullYear() % 100)}`
}

/** T-minus readout: T-2D 04:12, T-04:12:09, T+00:03:10 */
export function formatTMinus(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs
  const sign = diff >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(diff) / 1000)
  const days = Math.floor(s / 86400)
  s -= days * 86400
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  if (days > 0) return `T${sign}${days}D ${pad2(h)}:${pad2(m)}`
  return `T${sign}${pad2(h)}:${pad2(m)}:${pad2(s)}`
}

export const STAGE_PRIORITY: Record<AlertStage, string> = {
  day: 'ROUTINE',
  t15: 'PRIORITY',
  t0: 'FLASH',
}

export const STAGE_LABEL: Record<AlertStage, string> = {
  day: 'DAY-OF',
  t15: 'T-15',
  t0: 'T-0',
}

export const TYPE_CODE: Record<EntryType, string> = {
  note: 'NOTE',
  task: 'TASK',
  call: 'CALL',
}

/** One-line Log text for a fired alert. */
export function alertLogText(e: CalendarEntry, stage: AlertStage, now: Date): string {
  const when = e.time ? ` · ${e.time}` : ''
  return `[${STAGE_PRIORITY[stage]}] ${STAGE_LABEL[stage]} · ${TYPE_CODE[e.type]}: ${e.text}${when} · DTG ${formatDTG(now)}`
}
