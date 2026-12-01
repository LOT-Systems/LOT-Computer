/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, framework-free.
 *
 * The calendar is event-sourced from the Log:
 *   calendar_entry  — an entry was scheduled   (metadata: date, time?, text, entryType)
 *   calendar_alert  — an alert fired           (metadata: entryId, phase, lateMin)
 *   calendar_ack    — operator acted on entry  (metadata: entryId, action)
 *
 * Entry id === id of its calendar_entry log, so every alert / ack is
 * traceable back to the originating record.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertPhase = 'T-15' | 'T-0' | 'DAY'
export type AckAction = 'ack' | 'done' | 'cancel'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:MM 24h (local) — null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: Date | string
}

export const LEAD_MINUTES = 15
/** All-day entries alert at this local hour on the day. */
export const DAY_ALERT_HOUR = 8
/** Alerts older than this are considered stale and never fire. */
export const STALE_WINDOW_MIN = 12 * 60

const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

/** Parse loose operator input ("930", "9:30", "21", "0700") into HH:MM 24h. */
export function parseTime(input: string): string | null {
  const raw = (input || '').trim().replace(/[.\s]/g, ':')
  if (!raw) return null
  let h: number
  let m: number
  const colon = raw.match(/^(\d{1,2}):(\d{1,2})$/)
  if (colon) {
    h = Number(colon[1])
    m = Number(colon[2])
  } else if (/^\d{1,4}$/.test(raw)) {
    if (raw.length <= 2) {
      h = Number(raw)
      m = 0
    } else {
      h = Number(raw.slice(0, raw.length - 2))
      m = Number(raw.slice(-2))
    }
  } else {
    return null
  }
  if (!Number.isInteger(h) || !Number.isInteger(m)) return null
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function isValidDateKey(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
}

/** Local Date for an entry's due moment. All-day → DAY_ALERT_HOUR local. */
export function dueAt(entry: Pick<CalendarEntry, 'date' | 'time'>): Date {
  const [y, mo, d] = entry.date.split('-').map(Number)
  if (entry.time) {
    const [h, m] = entry.time.split(':').map(Number)
    return new Date(y, mo - 1, d, h, m, 0, 0)
  }
  return new Date(y, mo - 1, d, DAY_ALERT_HOUR, 0, 0, 0)
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

/** Fold calendar_* logs into the current entry state. */
export function buildEntries(logs: LogLike[]): CalendarEntry[] {
  const byId = new Map<string, CalendarEntry>()
  const acks: LogLike[] = []

  for (const log of logs) {
    if (log.event === 'calendar_entry') {
      const md = log.metadata || {}
      const text = String(md.text || log.text || '').trim()
      if (!isValidDateKey(md.date) || !text) continue
      const time = typeof md.time === 'string' ? parseTime(md.time) : null
      const type = ENTRY_TYPES.includes(md.entryType) ? (md.entryType as EntryType) : 'note'
      byId.set(log.id, {
        id: log.id,
        date: md.date,
        time,
        text,
        type,
        status: 'open',
        createdAt: new Date(log.createdAt).toISOString(),
      })
    } else if (log.event === 'calendar_ack') {
      acks.push(log)
    }
  }

  // Apply acks chronologically so the latest terminal action wins.
  acks
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .forEach((log) => {
      const entry = byId.get(log.metadata?.entryId)
      if (!entry) return
      const action = log.metadata?.action as AckAction
      if (action === 'done') entry.status = 'done'
      else if (action === 'cancel') entry.status = 'cancelled'
    })

  return Array.from(byId.values()).sort(
    (a, b) => dueAt(a).getTime() - dueAt(b).getTime() || a.createdAt.localeCompare(b.createdAt)
  )
}

/** Set of "entryId:phase" keys already fired (from calendar_alert logs). */
export function firedAlertKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const id = log.metadata?.entryId
    const phase = log.metadata?.phase
    if (id && phase) set.add(alertKey(id, phase))
  }
  return set
}

export function alertKey(entryId: string, phase: AlertPhase): string {
  return `${entryId}:${phase}`
}

export type DueAlert = {
  entry: CalendarEntry
  phase: AlertPhase
  /** Minutes past the phase trigger moment (0 = on time). */
  lateMin: number
}

/**
 * Which alerts should fire right now. Each (entry, phase) fires at most once
 * — `fired` is the union of server-side alert logs and local memory.
 * For timed entries only the most advanced phase fires (no stale T-15 after T-0).
 */
export function dueAlerts(entries: CalendarEntry[], now: Date, fired: Set<string>): DueAlert[] {
  const out: DueAlert[] = []
  const nowMs = now.getTime()

  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const due = dueAt(entry).getTime()

    if (!entry.time) {
      if (nowMs < due) continue
      const lateMin = Math.floor((nowMs - due) / 60000)
      // All-day: only on the day itself.
      if (entry.date !== dateKey(now)) continue
      if (!fired.has(alertKey(entry.id, 'DAY'))) out.push({ entry, phase: 'DAY', lateMin })
      continue
    }

    const lead = due - LEAD_MINUTES * 60000
    if (nowMs >= due) {
      const lateMin = Math.floor((nowMs - due) / 60000)
      if (lateMin > STALE_WINDOW_MIN) continue
      if (!fired.has(alertKey(entry.id, 'T-0'))) out.push({ entry, phase: 'T-0', lateMin })
    } else if (nowMs >= lead) {
      if (!fired.has(alertKey(entry.id, 'T-15')) && !fired.has(alertKey(entry.id, 'T-0'))) {
        out.push({ entry, phase: 'T-15', lateMin: 0 })
      }
    }
  }
  return out
}

/** Upcoming open entries (due today or later, or timed and not yet passed). */
export function upcoming(entries: CalendarEntry[], now: Date, limit = 10): CalendarEntry[] {
  const today = dateKey(now)
  return entries
    .filter((e) => e.status === 'open')
    .filter((e) => (e.time ? dueAt(e).getTime() >= now.getTime() - 60 * 60000 : e.date >= today))
    .slice(0, limit)
}

/**
 * Military countdown: "T-2D 04H", "T-03:42", "T+00:07", "T-0".
 * Under 24h → HH:MM. Past due → T+HH:MM.
 */
export function formatCountdown(entry: Pick<CalendarEntry, 'date' | 'time'>, now: Date): string {
  if (!entry.time) {
    const today = dateKey(now)
    if (entry.date === today) return 'TODAY'
    const [y, m, d] = entry.date.split('-').map(Number)
    const [ty, tm, td] = today.split('-').map(Number)
    const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000)
    return days > 0 ? `T-${days}D` : `T+${-days}D`
  }
  const diffMin = Math.round((dueAt(entry).getTime() - now.getTime()) / 60000)
  if (diffMin === 0) return 'T-0'
  const sign = diffMin > 0 ? '-' : '+'
  const abs = Math.abs(diffMin)
  if (abs >= 24 * 60) {
    const d = Math.floor(abs / (24 * 60))
    const h = Math.floor((abs % (24 * 60)) / 60)
    return `T${sign}${d}D ${String(h).padStart(2, '0')}H`
  }
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `T${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Short DTG-style stamp: "011430L DEC 26" (day+HHMM, L = local). */
export function formatDTG(d: Date): string {
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${dd}${hh}${mm}L ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`
}

export function typeCode(type: EntryType): string {
  return type === 'call' ? 'CALL' : type === 'task' ? 'TASK' : 'NOTE'
}
