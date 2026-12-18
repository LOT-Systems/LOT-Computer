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
 * The Log is the single source of truth. The calendar is event-sourced:
 *   calendar_entry   → creates an entry   (entry id = log id)
 *   calendar_status  → done / cancelled / reopened for an entry
 *   calendar_alert   → an alert that has already fired (dedupe ledger)
 *
 * Everything here takes `now` explicitly so it is deterministic and testable.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'
export type Precedence = 'ROUTINE' | 'PRIORITY' | 'IMMEDIATE' | 'FLASH'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) or null for all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type CalendarAlert = {
  key: string // `${entryId}:${phase}` — unique per entry & phase
  entryId: string
  phase: AlertPhase
  precedence: Precedence
  at: number // epoch ms the alert is due
  entry: CalendarEntry
}

type LogLike = {
  id: string
  event?: string | null
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: string | Date | null
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

/** Minutes before a timed entry when the warning alert fires. */
export const WARNING_LEAD_MIN = 15
/** Local hour an all-day entry raises its day-of alert. */
export const DAY_ALERT_HOUR = 9
/** How long after its due time an alert may still fire (catch-up window). */
export const ALERT_GRACE_MS = 30 * 60 * 1000

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function normalizeTime(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const m = raw.trim().match(TIME_RE)
  if (!m) return null
  return `${pad(Number(m[1]))}:${m[2]}`
}

/**
 * Split an optional leading time off free text.
 * "14:30 Call Anna" → { time: "14:30", text: "Call Anna" }
 * "9.05 standup"    → { time: "09:05", text: "standup" }
 */
export function parseEntryInput(input: string): { time: string | null; text: string } {
  const trimmed = input.trim()
  const m = trimmed.match(/^([01]?\d|2[0-3])[:.]([0-5]\d)\s+(.+)$/)
  if (m) return { time: `${pad(Number(m[1]))}:${m[2]}`, text: m[3].trim() }
  return { time: null, text: trimmed }
}

/** Local Date for an entry: its time, or start of day when all-day. */
export function entryDate(entry: Pick<CalendarEntry, 'date' | 'time'>, hourIfAllDay = 0): Date {
  const [y, mo, d] = entry.date.split('-').map(Number)
  if (entry.time) {
    const [h, mi] = entry.time.split(':').map(Number)
    return new Date(y, mo - 1, d, h, mi, 0, 0)
  }
  return new Date(y, mo - 1, d, hourIfAllDay, 0, 0, 0)
}

function createdAtString(v: LogLike['createdAt']): string {
  if (!v) return ''
  return typeof v === 'string' ? v : v.toISOString()
}

/** Fold the Log into the current calendar state. */
export function deriveEntries(logs: LogLike[]): CalendarEntry[] {
  const byId = new Map<string, CalendarEntry>()
  const statusEvents: { entryId: string; status: EntryStatus; at: string }[] = []

  for (const log of logs) {
    if (!log || !log.metadata) continue
    if (log.event === 'calendar_entry') {
      const date = log.metadata.date
      const text = (log.metadata.text as string) || log.text || ''
      if (typeof date !== 'string' || !DATE_RE.test(date) || !text.trim()) continue
      const type = ENTRY_TYPES.includes(log.metadata.entryType) ? log.metadata.entryType : 'note'
      byId.set(log.id, {
        id: log.id,
        date,
        time: normalizeTime(log.metadata.time),
        text: text.trim(),
        type,
        status: 'open',
        createdAt: createdAtString(log.createdAt),
      })
    } else if (log.event === 'calendar_status') {
      const entryId = log.metadata.entryId
      const status = log.metadata.status
      if (typeof entryId !== 'string') continue
      if (status !== 'done' && status !== 'cancelled' && status !== 'open') continue
      statusEvents.push({ entryId, status, at: createdAtString(log.createdAt) })
    }
  }

  // Apply status changes oldest → newest so the latest wins.
  statusEvents.sort((a, b) => a.at.localeCompare(b.at))
  for (const s of statusEvents) {
    const e = byId.get(s.entryId)
    if (e) e.status = s.status
  }

  return Array.from(byId.values()).sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // all-day first, then by time
  if (a.time !== b.time) {
    if (!a.time) return -1
    if (!b.time) return 1
    return a.time.localeCompare(b.time)
  }
  return a.createdAt.localeCompare(b.createdAt)
}

/** Open entries from today forward, plus open tasks that are overdue. */
export function getUpcoming(entries: CalendarEntry[], now: Date, limit = 10): CalendarEntry[] {
  const today = toDateKey(now)
  return entries
    .filter(e => e.status === 'open' && (e.date >= today || e.type === 'task'))
    .slice(0, limit)
}

export function isOverdue(entry: CalendarEntry, now: Date): boolean {
  if (entry.status !== 'open') return false
  if (entry.time) return entryDate(entry).getTime() < now.getTime()
  return entry.date < toDateKey(now)
}

/** Next open timed entry that has not started yet — the countdown target. */
export function getNextTimed(entries: CalendarEntry[], now: Date): CalendarEntry | null {
  const t = now.getTime()
  for (const e of entries) {
    if (e.status !== 'open' || !e.time) continue
    if (entryDate(e).getTime() > t) return e
  }
  return null
}

/** Alert keys already present in the Log. */
export function firedAlertKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log?.event === 'calendar_alert' && typeof log.metadata?.alertKey === 'string') {
      set.add(log.metadata.alertKey)
    }
  }
  return set
}

/** Every alert an entry can raise. */
export function alertsForEntry(entry: CalendarEntry): CalendarAlert[] {
  if (entry.status !== 'open') return []
  const mk = (phase: AlertPhase, precedence: Precedence, at: number): CalendarAlert => ({
    key: `${entry.id}:${phase}`,
    entryId: entry.id,
    phase,
    precedence,
    at,
    entry,
  })
  if (entry.time) {
    const start = entryDate(entry).getTime()
    return [
      mk('T-15', entry.type === 'call' ? 'IMMEDIATE' : 'PRIORITY', start - WARNING_LEAD_MIN * 60_000),
      mk('T-0', 'FLASH', start),
    ]
  }
  return [mk('DAY', 'ROUTINE', entryDate(entry, DAY_ALERT_HOUR).getTime())]
}

/**
 * Alerts that are due now: past their trigger time, still inside the grace
 * window, not yet fired. When both T-15 and T-0 of one entry are due (e.g.
 * the page was opened late) only the most recent phase is returned.
 */
export function getDueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: Date
): CalendarAlert[] {
  const t = now.getTime()
  const due: CalendarAlert[] = []
  for (const entry of entries) {
    const alerts = alertsForEntry(entry).filter(
      a => a.at <= t && t - a.at <= ALERT_GRACE_MS && !fired.has(a.key)
    )
    if (alerts.length === 0) continue
    alerts.sort((a, b) => b.at - a.at)
    const latest = alerts[0]
    // If a later phase already fired, the earlier one is stale.
    const laterFired = alertsForEntry(entry).some(a => a.at > latest.at && fired.has(a.key))
    if (!laterFired) due.push(latest)
  }
  return due.sort((a, b) => a.at - b.at)
}

/** Milliseconds until the next alert trigger (for scheduling a precise wake). */
export function msUntilNextAlert(entries: CalendarEntry[], fired: Set<string>, now: Date): number | null {
  const t = now.getTime()
  let best: number | null = null
  for (const entry of entries) {
    for (const a of alertsForEntry(entry)) {
      if (a.at > t && !fired.has(a.key) && (best === null || a.at - t < best)) best = a.at - t
    }
  }
  return best
}

/** T-minus clock: "T-02:14:09", or "T-3D 04:10:00" beyond 24h. */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const clock = `${pad(h)}:${pad(m)}:${pad(sec)}`
  return d > 0 ? `T-${d}D ${clock}` : `T-${clock}`
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/**
 * Military date-time group in local time ("J" — Juliet zone suffix).
 * 18 Dec 2026 14:30 → "181430J DEC 26"
 */
export function formatDTG(d: Date): string {
  return `${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}J ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`
}

/** Four-digit serial derived from the alert key — stable across reloads. */
export function alertSerial(key: string): string {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return String(h % 10000).padStart(4, '0')
}

export function phaseLabel(phase: AlertPhase): string {
  if (phase === 'T-15') return `T-${WARNING_LEAD_MIN} MIN`
  if (phase === 'T-0') return 'H-HOUR'
  return 'DAY OF'
}

/** One-line Log text for a fired alert. */
export function alertLogText(a: CalendarAlert): string {
  const when = a.entry.time ? ` ${a.entry.time}` : ''
  return `[${a.precedence}] ${phaseLabel(a.phase)} · ${a.entry.type.toUpperCase()}${when} · ${a.entry.text}`
}
