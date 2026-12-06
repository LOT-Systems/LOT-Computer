/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, dependency-free logic for the Calendar widget.
 *
 * Storage model (append-only, rides on the Log table):
 *   calendar_entry  — a scheduled item       metadata: { date, time?, text, entryType }
 *   calendar_status — a state change         metadata: { entryId, status: 'done' | 'cancelled' | 'open' }
 *   calendar_alert  — a fired notification   metadata: { entryId, stage, date, time?, text, entryType, firedAt }
 *
 * Every alert is keyed `${entryId}:${stage}`. Keys found in calendar_alert logs
 * (cross-device) or in the local fired-ledger (same device, before the log
 * round-trips) are never fired twice.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 'T-15' | 'T-0' | 'DAY'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local, 24h) — null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type DueAlert = {
  key: string
  entry: CalendarEntry
  stage: AlertStage
  at: number // epoch ms the alert was scheduled for
  late: boolean // fired after its slot (device was asleep / tab closed)
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

/** All-day entries alert at this local hour on their date. */
export const DAY_ALERT_HOUR = 9
/** Lead time for the pre-alert on timed entries. */
export const PRE_ALERT_MIN = 15
/** Alerts older than this are considered stale and are silently skipped. */
export const STALE_AFTER_MIN = 6 * 60
/** Grace window: an alert inside this window is "on time", after it "late". */
export const LATE_AFTER_MIN = 2

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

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
 * Normalize loose user input into HH:mm. Accepts "9", "930", "0930", "9:30",
 * "21.30", "9pm", "9:30 am". Returns null when unparseable.
 */
export function normalizeTime(raw: string): string | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, '')
  if (!s) return null
  const m = s.match(/^(\d{1,2})(?:[:.h]?(\d{2}))?(am|pm|a|p)?$/)
  if (!m) return null
  let h = Number(m[1])
  const min = m[2] ? Number(m[2]) : 0
  const mer = m[3]
  if (mer) {
    if (h < 1 || h > 12) return null
    const pm = mer.startsWith('p')
    if (h === 12) h = pm ? 12 : 0
    else if (pm) h += 12
  }
  if (h > 23 || min > 59) return null
  return `${pad2(h)}:${pad2(min)}`
}

/** Local epoch ms for an entry's date + time (or DAY_ALERT_HOUR for all-day). */
export function entryTimestamp(date: string, time: string | null, dayHour = DAY_ALERT_HOUR): number {
  const [y, m, d] = date.split('-').map(Number)
  if (time) {
    const [hh, mm] = time.split(':').map(Number)
    return new Date(y, m - 1, d, hh, mm, 0, 0).getTime()
  }
  return new Date(y, m - 1, d, dayHour, 0, 0, 0).getTime()
}

/** Sort key: date, then timed entries by time, all-day entries first. */
function sortKey(e: CalendarEntry): string {
  return `${e.date} ${e.time ?? '00:00'}${e.time ? '1' : '0'} ${e.createdAt}`
}

/**
 * Build the entry list from raw logs. Applies the most recent calendar_status
 * per entry. Malformed entries are dropped rather than crashing the widget.
 */
export function parseEntries(logs: LogLike[]): CalendarEntry[] {
  const statusById = new Map<string, { status: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const id = log.metadata?.entryId
    const status = log.metadata?.status
    if (typeof id !== 'string' || !['open', 'done', 'cancelled'].includes(status)) continue
    const at = new Date(log.createdAt).getTime()
    const prev = statusById.get(id)
    if (!prev || at >= prev.at) statusById.set(id, { status, at })
  }

  const out: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date
    if (!isValidDate(date)) continue
    const text = String(log.metadata.text || '').trim()
    if (!text) continue
    const rawType = log.metadata.entryType
    const type: EntryType = ENTRY_TYPES.includes(rawType) ? rawType : 'note'
    const time = isValidTime(log.metadata.time) ? log.metadata.time : null
    out.push({
      id: log.id,
      date,
      time,
      text,
      type,
      status: statusById.get(log.id)?.status ?? 'open',
      createdAt: new Date(log.createdAt).toISOString(),
    })
  }
  return out.sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
}

/** Set of `${entryId}:${stage}` keys already fired according to the Log. */
export function firedKeysFromLogs(logs: LogLike[]): Set<string> {
  const keys = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const id = log.metadata?.entryId
    const stage = log.metadata?.stage
    if (typeof id === 'string' && typeof stage === 'string') keys.add(`${id}:${stage}`)
  }
  return keys
}

/**
 * Alert slots for one entry. Slots scheduled before the entry existed are
 * dropped — logging something "for 09:00" at 10:00 must not fire a LATE alert.
 */
export function alertSlots(entry: CalendarEntry): Array<{ stage: AlertStage; at: number }> {
  const slots: Array<{ stage: AlertStage; at: number }> = entry.time
    ? [
        { stage: 'T-15', at: entryTimestamp(entry.date, entry.time) - PRE_ALERT_MIN * 60_000 },
        { stage: 'T-0', at: entryTimestamp(entry.date, entry.time) },
      ]
    : [{ stage: 'DAY', at: entryTimestamp(entry.date, null) }]
  const created = Date.parse(entry.createdAt)
  return Number.isFinite(created) ? slots.filter(s => s.at >= created) : slots
}

/**
 * Compute alerts that should fire right now. Rules:
 *  - only open entries alert
 *  - a slot fires once its time has passed and it isn't in `fired`
 *  - slots older than STALE_AFTER_MIN are skipped (no 3am backlog storm)
 *  - for a timed entry, if T-0 is due, T-15 is superseded (never both at once)
 */
export function computeDueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: number
): DueAlert[] {
  const due: DueAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const slots = alertSlots(entry)
    const ready = slots.filter(
      s => s.at <= now && now - s.at <= STALE_AFTER_MIN * 60_000 && !fired.has(`${entry.id}:${s.stage}`)
    )
    if (!ready.length) continue
    // Most advanced slot wins; earlier slots are marked superseded by the caller.
    const slot = ready[ready.length - 1]
    due.push({
      key: `${entry.id}:${slot.stage}`,
      entry,
      stage: slot.stage,
      at: slot.at,
      // A pre-alert is advisory; only the event itself (T-0 / DAY) can be late.
      late: slot.stage !== 'T-15' && now - slot.at > LATE_AFTER_MIN * 60_000,
    })
  }
  return due.sort((a, b) => a.at - b.at)
}

/**
 * Rebuild on-screen alerts from persisted keys (un-ACKed alerts survive a
 * reload). Drops keys whose entry is gone, closed, or past the stale window.
 */
export function restoreAlerts(keys: string[], entries: CalendarEntry[], now: number): DueAlert[] {
  const byId = new Map(entries.map(e => [e.id, e]))
  const out: DueAlert[] = []
  for (const key of keys) {
    const i = key.lastIndexOf(':')
    if (i < 0) continue
    const entry = byId.get(key.slice(0, i))
    const stage = key.slice(i + 1) as AlertStage
    if (!entry || entry.status !== 'open') continue
    const slot = alertSlots(entry).find(s => s.stage === stage)
    if (!slot || now - slot.at > STALE_AFTER_MIN * 60_000) continue
    out.push({ key, entry, stage, at: slot.at, late: stage !== 'T-15' && now - slot.at > LATE_AFTER_MIN * 60_000 })
  }
  return out.sort((a, b) => a.at - b.at)
}

/** Keys a fired alert supersedes (e.g. T-0 supersedes T-15). */
export function supersededKeys(alert: DueAlert): string[] {
  if (alert.stage === 'T-0') return [`${alert.entry.id}:T-15`]
  return []
}

/** Next pending slot across all open entries — drives the precise timer. */
export function nextAlertAt(entries: CalendarEntry[], fired: Set<string>, now: number): number | null {
  let best: number | null = null
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    for (const s of alertSlots(entry)) {
      if (s.at <= now || fired.has(`${entry.id}:${s.stage}`)) continue
      if (best === null || s.at < best) best = s.at
    }
  }
  return best
}

// ─── Military formatting ─────────────────────────────────────────────────────

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/**
 * NATO military time zone letter for the local UTC offset. Whole-hour
 * offsets map to A–M (east) / N–Y (west), UTC is Z. Fractional offsets
 * have no letter; we fall back to J ("Juliet" = local time).
 */
export function zoneLetter(offsetMinutesEastOfUtc: number): string {
  if (offsetMinutesEastOfUtc === 0) return 'Z'
  if (offsetMinutesEastOfUtc % 60 !== 0) return 'J'
  const h = offsetMinutesEastOfUtc / 60
  if (h > 0 && h <= 12) return 'ABCDEFGHIKLM'[h - 1] // J is skipped
  if (h < 0 && h >= -12) return 'NOPQRSTUVWXY'[-h - 1]
  return 'J'
}

/** Date-Time Group, e.g. "061430R DEC 26". */
export function formatDTG(ms: number): string {
  const d = new Date(ms)
  const letter = zoneLetter(-d.getTimezoneOffset())
  return `${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}${letter} ${MONTHS[d.getMonth()]} ${pad2(d.getFullYear() % 100)}`
}

/** "0930" style 24h clock. */
export function formatMilTime(time: string | null): string {
  return time ? time.replace(':', '') : '----'
}

/**
 * Countdown relative to now: "T-02:14" (hh:mm until), "T+00:05" after,
 * "T-3D" for more than 48h out.
 */
export function formatCountdown(targetMs: number, now: number): string {
  const diff = targetMs - now
  const sign = diff >= 0 ? '-' : '+'
  const abs = Math.abs(diff)
  const totalMin = Math.floor(abs / 60_000)
  if (totalMin >= 48 * 60) return `T${sign}${Math.floor(totalMin / (24 * 60))}D`
  return `T${sign}${pad2(Math.floor(totalMin / 60))}:${pad2(totalMin % 60)}`
}

/** Precedence word for the alert banner. */
export function precedence(alert: Pick<DueAlert, 'stage' | 'late'>): 'FLASH' | 'IMMEDIATE' | 'PRIORITY' | 'ROUTINE' {
  if (alert.stage === 'T-0') return alert.late ? 'IMMEDIATE' : 'FLASH'
  if (alert.stage === 'T-15') return 'PRIORITY'
  return 'ROUTINE'
}

/** Short reference code for an entry, e.g. "CAL-7F3A". Stable per entry id. */
export function entryRef(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return `CAL-${(h & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`
}

/** The single log line written when an alert fires. */
export function alertLogText(alert: DueAlert): string {
  const e = alert.entry
  return `[${precedence(alert)}] ${entryRef(e.id)} ${e.type.toUpperCase()} · ${e.text} · ${alert.stage}${alert.late ? ' LATE' : ''} · ${formatDTG(alert.at)}`
}
