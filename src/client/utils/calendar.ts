/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure logic, no React, no network.
 *
 * Storage model is append-only on top of Log:
 *   calendar_entry   { date, time?, text, entryType }      → creates an entry (id = log.id)
 *   calendar_update  { refId, action: done|drop|restore }  → status change, last write wins
 *   calendar_alert   { refId, key, stage, ... }            → an alert that fired (dedupe ledger)
 *
 * Dates are local calendar days (YYYY-MM-DD), times are local 24h (HH:mm).
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'active' | 'done' | 'dropped'
export type UpdateAction = 'done' | 'drop' | 'restore'
/** T-15 = pre-alert · T-0 = on time · D-0 = all-day entry, morning of */
export type AlertStage = 'T-15' | 'T-0' | 'D-0'

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']
export const PRE_ALERT_MIN = 15
/** A T-0 alert still fires if the app was closed at start time, up to this late. */
export const T0_GRACE_MIN = 30
/** All-day entries alert from this local hour on the day itself. */
export const DAY_ALERT_HOUR = 8

export type CalendarEntry = {
  id: string
  date: string
  time: string | null
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: number
}

export type DueAlert = {
  key: string
  stage: AlertStage
  entry: CalendarEntry
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: Date | string
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

const pad = (n: number) => String(n).padStart(2, '0')
const ts = (d: Date | string) => new Date(d).getTime() || 0

export function isValidTime(t: unknown): t is string {
  return typeof t === 'string' && TIME_RE.test(t)
}

/**
 * Lenient time input → 'HH:mm' | null (empty) | undefined (invalid).
 * Accepts: '9' '09' '930' '0930' '9:30' '14.30' '1430'.
 */
export function parseTimeInput(raw: string): string | null | undefined {
  const s = raw.trim()
  if (!s) return null
  const digits = s.replace(/[^\d]/g, '')
  if (!/^[\d\s:.hH]+$/.test(s) || !digits || digits.length > 4) return undefined
  let h: number
  let m: number
  if (/[:.hH]/.test(s)) {
    const [hs, ms = '0'] = s.split(/[:.hH]/)
    h = Number(hs)
    m = Number(ms || '0')
  } else if (digits.length <= 2) {
    h = Number(digits)
    m = 0
  } else {
    h = Number(digits.slice(0, digits.length - 2))
    m = Number(digits.slice(-2))
  }
  if (!Number.isInteger(h) || !Number.isInteger(m) || h > 23 || m > 59) return undefined
  return `${pad(h)}:${pad(m)}`
}

export function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Local Date for an entry's start. All-day entries start at 00:00. */
export function entryStart(e: Pick<CalendarEntry, 'date' | 'time'>): Date {
  const [y, mo, d] = e.date.split('-').map(Number)
  const [h, mi] = e.time ? e.time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0)
}

function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // All-day first, then by time
  const at = a.time ?? ''
  const bt = b.time ?? ''
  if (at !== bt) return at < bt ? -1 : 1
  return a.createdAt - b.createdAt
}

/** Fold the log stream into the current calendar state. */
export function buildEntries(logs: LogLike[]): CalendarEntry[] {
  const byId = new Map<string, CalendarEntry>()

  for (const log of logs) {
    if (log.event !== 'calendar_entry') continue
    const md = log.metadata || {}
    const date = md.date
    const text = String(md.text || log.text || '').trim()
    if (typeof date !== 'string' || !DATE_RE.test(date) || !text) continue
    const type: EntryType = ENTRY_TYPES.includes(md.entryType) ? md.entryType : 'note'
    byId.set(log.id, {
      id: log.id,
      date,
      time: isValidTime(md.time) ? md.time : null,
      text,
      type,
      status: 'active',
      createdAt: ts(log.createdAt),
    })
  }

  const updates = logs
    .filter(l => l.event === 'calendar_update' && l.metadata?.refId)
    .sort((a, b) => ts(a.createdAt) - ts(b.createdAt))

  for (const u of updates) {
    const entry = byId.get(u.metadata!.refId)
    if (!entry) continue
    const action = u.metadata!.action as UpdateAction
    if (action === 'done') entry.status = 'done'
    else if (action === 'drop') entry.status = 'dropped'
    else if (action === 'restore') entry.status = 'active'
  }

  return Array.from(byId.values()).sort(compareEntries)
}

/** Active entries from today on, nearest first. */
export function upcoming(entries: CalendarEntry[], now: Date): CalendarEntry[] {
  const today = localDateKey(now)
  return entries.filter(e => e.status === 'active' && e.date >= today)
}

/** Active entries whose day has passed without being closed. */
export function overdue(entries: CalendarEntry[], now: Date): CalendarEntry[] {
  const today = localDateKey(now)
  return entries.filter(e => e.status === 'active' && e.date < today && e.type !== 'note')
}

/**
 * Next entry to count down to: the nearest active timed entry still ahead,
 * otherwise the nearest all-day entry from tomorrow on.
 */
export function nextEntry(entries: CalendarEntry[], now: Date): CalendarEntry | null {
  const t = now.getTime()
  const today = localDateKey(now)
  for (const e of entries) {
    if (e.status !== 'active' || e.date < today) continue
    if (e.time) {
      if (entryStart(e).getTime() > t) return e
    } else if (e.date > today) {
      return e
    }
  }
  return null
}

export function alertKey(id: string, stage: AlertStage): string {
  return `${id}:${stage}`
}

/** Keys of alerts already recorded in the Log. */
export function firedFromLogs(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const l of logs) {
    if (l.event === 'calendar_alert' && typeof l.metadata?.key === 'string') set.add(l.metadata.key)
  }
  return set
}

/**
 * Alerts that should fire now and have not fired yet.
 * Only the most advanced stage fires per entry — a T-0 alert supersedes a
 * missed T-15, so opening the app late never produces a double ping.
 */
export function dueAlerts(entries: CalendarEntry[], now: Date, fired: Set<string>): DueAlert[] {
  const t = now.getTime()
  const today = localDateKey(now)
  const out: DueAlert[] = []

  for (const e of entries) {
    if (e.status !== 'active') continue

    if (!e.time) {
      if (e.date !== today || now.getHours() < DAY_ALERT_HOUR) continue
      const key = alertKey(e.id, 'D-0')
      if (!fired.has(key)) out.push({ key, stage: 'D-0', entry: e })
      continue
    }

    const diff = entryStart(e).getTime() - t
    let stage: AlertStage | null = null
    if (diff <= 0 && diff > -T0_GRACE_MIN * 60_000) stage = 'T-0'
    else if (diff > 0 && diff <= PRE_ALERT_MIN * 60_000) stage = 'T-15'
    if (!stage) continue

    const key = alertKey(e.id, stage)
    if (fired.has(key)) continue
    // T-15 for an entry whose T-0 already fired can't happen (time moves forward),
    // but a T-0 after a fired T-15 must still go out.
    out.push({ key, stage, entry: e })
  }

  return out
}

/**
 * Military countdown. Ahead: 'T-02:14:05' · beyond a day: 'T-3D 04:10'.
 * Behind: 'T+00:05:12'.
 */
export function formatCountdown(ms: number): string {
  const sign = ms >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(ms) / 1000)
  const d = Math.floor(s / 86400)
  s -= d * 86400
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  if (d > 0) return `T${sign}${d}D ${pad(h)}:${pad(m)}`
  return `T${sign}${pad(h)}:${pad(m)}:${pad(s)}`
}

/** Date-time group, local zone: '031430L DEC 26'. All-day → '03----L DEC 26'. */
export function formatDTG(e: Pick<CalendarEntry, 'date' | 'time'>): string {
  const [y, mo, d] = e.date.split('-')
  const hm = e.time ? e.time.replace(':', '') : '----'
  return `${d}${hm}L ${MONTHS[Number(mo) - 1]} ${y.slice(2)}`
}

export function stageLabel(stage: AlertStage): string {
  if (stage === 'T-15') return `T-${PRE_ALERT_MIN}`
  if (stage === 'T-0') return 'T-0 · EXECUTE'
  return 'D-DAY'
}

/** Log line for a fired alert — stable format, parsed by nothing, read by humans. */
export function alertLogText(a: DueAlert): string {
  return `[CAL ALERT] ${stageLabel(a.stage)} · ${a.entry.type.toUpperCase()}: ${a.entry.text} · ${formatDTG(a.entry)}`
}

/** Month grid, ISO weeks (Mon first). Always starts from day 1 — no month overflow. */
export function getMonthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const cells = Math.ceil((lead + lastDay) / 7) * 7
  const weeks: Date[][] = []
  for (let i = 0; i < cells; i++) {
    if (i % 7 === 0) weeks.push([])
    weeks[weeks.length - 1].push(new Date(year, month, 1 - lead + i))
  }
  return weeks
}
