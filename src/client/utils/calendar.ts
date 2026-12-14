/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure functions, no React, no network.
 *
 * The calendar is append-only and lives entirely in the Log:
 *   calendar_entry   { date, time?, text, entryType }        — creates an entry (entry id = log id)
 *   calendar_status  { entryId, status: 'done'|'cancelled'|'open' } — latest status wins
 *   calendar_alert   { entryId, stage }                       — an alert that fired (dedupe source)
 *
 * Alert stages:
 *   T-15  15 minutes before a timed entry
 *   T-0   at the entry time
 *   DAY   08:00 local on the day of an all-day entry
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 'T-15' | 'T-0' | 'DAY'

export type CalendarLog = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: string | Date
}

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
}

export type CalendarAlert = {
  key: string // `${entryId}:${stage}`
  entryId: string
  stage: AlertStage
  at: number // epoch ms the stage became due
  entry: CalendarEntry
}

export const ALERT_LEAD_MIN = 15
export const DAY_ALERT_HOUR = 8
/** How long after a stage becomes due it may still fire (missed alerts older than this are dropped). */
export const ALERT_GRACE_MS: Record<AlertStage, number> = {
  'T-15': ALERT_LEAD_MIN * 60 * 1000,
  'T-0': 60 * 60 * 1000,
  DAY: 12 * 60 * 60 * 1000,
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const TYPES: EntryType[] = ['note', 'task', 'call']
const STATUSES: EntryStatus[] = ['open', 'done', 'cancelled']

export function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function isValidTime(s: unknown): s is string {
  return typeof s === 'string' && TIME_RE.test(s)
}

/** Parse loose user time input: "9", "930", "9:30", "21.05" → "HH:mm" or null. */
export function parseTimeInput(raw: string): string | null {
  const s = raw.trim().replace('.', ':')
  if (!s) return null
  let h: number
  let m: number
  if (s.includes(':')) {
    const [a, b] = s.split(':')
    if (!/^\d{1,2}$/.test(a) || !/^\d{2}$/.test(b)) return null
    h = Number(a)
    m = Number(b)
  } else if (/^\d{1,4}$/.test(s)) {
    if (s.length <= 2) {
      h = Number(s)
      m = 0
    } else {
      h = Number(s.slice(0, s.length - 2))
      m = Number(s.slice(-2))
    }
  } else {
    return null
  }
  if (h > 23 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Local epoch ms for an entry's date + time (all-day → 00:00). */
export function entryEpoch(date: string, time: string | null): number {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
}

function logTime(l: CalendarLog): number {
  if (!l.createdAt) return 0
  const t = new Date(l.createdAt).getTime()
  return Number.isFinite(t) ? t : 0
}

/** Fold the append-only calendar logs into current entries. Invalid records are ignored. */
export function buildEntries(logs: CalendarLog[]): CalendarEntry[] {
  const statusByEntry = new Map<string, { status: EntryStatus; t: number }>()
  for (const l of logs) {
    if (l.event !== 'calendar_status') continue
    const entryId = l.metadata?.entryId
    const status = l.metadata?.status
    if (typeof entryId !== 'string' || !STATUSES.includes(status)) continue
    const t = logTime(l)
    const prev = statusByEntry.get(entryId)
    if (!prev || t >= prev.t) statusByEntry.set(entryId, { status, t })
  }

  const seen = new Set<string>()
  const entries: CalendarEntry[] = []
  for (const l of logs) {
    if (l.event !== 'calendar_entry' || !l.metadata || seen.has(l.id)) continue
    seen.add(l.id)
    const date = l.metadata.date
    const text = String(l.metadata.text || l.text || '').trim()
    if (!isValidDate(date) || !text) continue
    const time = isValidTime(l.metadata.time) ? l.metadata.time : null
    const type: EntryType = TYPES.includes(l.metadata.entryType) ? l.metadata.entryType : 'note'
    entries.push({
      id: l.id,
      date,
      time,
      text,
      type,
      status: statusByEntry.get(l.id)?.status ?? 'open',
    })
  }
  return entries.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  // all-day first, then by time
  const at = a.time ?? ''
  const bt = b.time ?? ''
  if (at !== bt) return at < bt ? -1 : 1
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

/** Set of `${entryId}:${stage}` keys already logged as fired. */
export function firedAlertKeys(logs: CalendarLog[]): Set<string> {
  const s = new Set<string>()
  for (const l of logs) {
    if (l.event !== 'calendar_alert') continue
    const { entryId, stage } = l.metadata || {}
    if (typeof entryId === 'string' && typeof stage === 'string') s.add(`${entryId}:${stage}`)
  }
  return s
}

export function alertStagesFor(entry: CalendarEntry): { stage: AlertStage; at: number }[] {
  if (entry.time) {
    const t0 = entryEpoch(entry.date, entry.time)
    return [
      { stage: 'T-15', at: t0 - ALERT_LEAD_MIN * 60 * 1000 },
      { stage: 'T-0', at: t0 },
    ]
  }
  const dayStart = entryEpoch(entry.date, null)
  return [{ stage: 'DAY', at: dayStart + DAY_ALERT_HOUR * 60 * 60 * 1000 }]
}

/**
 * Alerts that are due at `now` and have not fired yet.
 * Only open entries alert. A T-15 is superseded once T-0 is due (only the
 * latest stage of an entry fires, so a late-opened tab does not double-alert).
 */
export function dueAlerts(entries: CalendarEntry[], now: number, fired: Set<string>): CalendarAlert[] {
  const out: CalendarAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const stages = alertStagesFor(entry).filter(s => now >= s.at && now < s.at + ALERT_GRACE_MS[s.stage])
    if (!stages.length) continue
    const latest = stages[stages.length - 1]
    const key = `${entry.id}:${latest.stage}`
    if (fired.has(key)) continue
    out.push({ key, entryId: entry.id, stage: latest.stage, at: latest.at, entry })
  }
  return out.sort((a, b) => a.at - b.at)
}

/** Open entries from today onward (timed entries today that are >1h past are dropped). */
export function upcomingEntries(entries: CalendarEntry[], now: number, limit = 10): CalendarEntry[] {
  const d = new Date(now)
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return entries
    .filter(e => e.status === 'open' && e.date >= today)
    .filter(e => !(e.date === today && e.time && entryEpoch(e.date, e.time) + 60 * 60 * 1000 < now))
    .slice(0, limit)
}

/** Next open timed-or-all-day entry whose moment is still ahead (or all-day today). */
export function nextEntry(entries: CalendarEntry[], now: number): CalendarEntry | null {
  for (const e of upcomingEntries(entries, now, 1000)) {
    if (!e.time) return e
    if (entryEpoch(e.date, e.time) >= now) return e
  }
  return null
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const p2 = (n: number) => String(n).padStart(2, '0')

/** Military Date-Time Group in Zulu: "142330Z DEC 26". */
export function formatDTG(epoch: number): string {
  const d = new Date(epoch)
  return `${p2(d.getUTCDate())}${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}Z ${MONTHS[d.getUTCMonth()]} ${p2(d.getUTCFullYear() % 100)}`
}

/** Countdown "T-2D 04:12", "T-04:12:09", or "T+00:03:10" once passed. */
export function formatCountdown(target: number, now: number): string {
  const diff = target - now
  const sign = diff >= 0 ? '-' : '+'
  let s = Math.floor(Math.abs(diff) / 1000)
  const days = Math.floor(s / 86400)
  s -= days * 86400
  const h = Math.floor(s / 3600)
  s -= h * 3600
  const m = Math.floor(s / 60)
  s -= m * 60
  if (days > 0) return `T${sign}${days}D ${p2(h)}:${p2(m)}`
  return `T${sign}${p2(h)}:${p2(m)}:${p2(s)}`
}

export const TYPE_CODE: Record<EntryType, string> = { note: 'NOTE', task: 'TASK', call: 'CALL' }

/** Single-line alert text used for the Log record and the browser notification. */
export function alertLine(a: CalendarAlert): string {
  const when = a.entry.time ? a.entry.time : 'ALL DAY'
  return `[ALERT ${a.stage}] ${TYPE_CODE[a.entry.type]}: ${a.entry.text} · ${when} · ${formatDTG(entryEpoch(a.entry.date, a.entry.time))}`
}
