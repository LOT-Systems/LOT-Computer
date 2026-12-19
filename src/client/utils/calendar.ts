/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar engine — pure, dependency-free logic for the Calendar widget.
 *
 * Everything time-related lives here so it can be reasoned about and tested
 * in isolation from React:
 *   - parsing calendar_entry / calendar_status / calendar_alert logs
 *   - folding status changes (done / cancelled) onto entries
 *   - computing the alert schedule (T-60 / T-15 / T-0, D-1 / D-DAY)
 *   - picking which alert is due now (with catch-up collapse after sleep)
 *   - formatting T-minus countdowns and military time stamps
 *
 * Logs are append-only on the server, so state changes are modelled as
 * events: a `calendar_status` log references the entry's log id.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 'D-1' | 'D-DAY' | 'T-60' | 'T-15' | 'T-0'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) — null = all-day
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: string
}

export type ScheduledAlert = {
  key: string // `${entryId}:${stage}` — globally unique dedupe key
  entryId: string
  stage: AlertStage
  fireAt: number // epoch ms
}

type LogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt?: Date | string
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

/** Hour (local) at which all-day alerts fire. */
export const ALL_DAY_ALERT_HOUR = 9
/** Hour (local) on the previous day for the D-1 heads-up. */
export const EVE_ALERT_HOUR = 18
/** A missed alert older than this is silently retired instead of fired. */
export const ALERT_STALE_MS = 30 * 60 * 1000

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

/** Normalise loose user input ("9", "930", "9:30", "21.05") into HH:mm, or null. */
export function normalizeTime(input: string): string | null {
  const raw = input.trim().replace(/[.\-h]/gi, ':')
  if (!raw) return null
  let h: number
  let m: number
  if (raw.includes(':')) {
    const [hs, ms = '0'] = raw.split(':')
    if (!/^\d{1,2}$/.test(hs) || !/^\d{1,2}$/.test(ms)) return null
    h = Number(hs)
    m = Number(ms)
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
  if (h > 23 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Local epoch ms for an entry's moment. All-day entries resolve to 00:00. */
export function entryMoment(date: string, time: string | null): number {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
}

function localAt(date: string, dayOffset: number, hour: number): number {
  const [y, mo, d] = date.split('-').map(Number)
  return new Date(y, mo - 1, d + dayOffset, hour, 0, 0, 0).getTime()
}

/** Build entries from raw logs, folding in the latest calendar_status per entry. */
export function parseEntries(logs: LogLike[]): CalendarEntry[] {
  const statusById = new Map<string, { status: EntryStatus; at: number }>()
  for (const log of logs) {
    if (log.event !== 'calendar_status') continue
    const entryId = log.metadata?.entryId
    const status = log.metadata?.status
    if (typeof entryId !== 'string') continue
    if (status !== 'open' && status !== 'done' && status !== 'cancelled') continue
    const at = log.createdAt ? new Date(log.createdAt).getTime() : 0
    const prev = statusById.get(entryId)
    if (!prev || at >= prev.at) statusById.set(entryId, { status, at })
  }

  const out: CalendarEntry[] = []
  for (const log of logs) {
    if (log.event !== 'calendar_entry' || !log.metadata) continue
    const date = log.metadata.date
    const text = String(log.metadata.text || log.text || '').trim()
    if (!isValidDate(date) || !text) continue
    const time = isValidTime(log.metadata.time) ? log.metadata.time : null
    const type: EntryType = ENTRY_TYPES.includes(log.metadata.entryType)
      ? log.metadata.entryType
      : 'note'
    out.push({
      id: log.id,
      date,
      time,
      text,
      type,
      status: statusById.get(log.id)?.status || 'open',
      createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : '',
    })
  }
  return out.sort(compareEntries)
}

export function compareEntries(a: CalendarEntry, b: CalendarEntry): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  // All-day entries lead the day, then chronological.
  if (a.time !== b.time) {
    if (a.time === null) return -1
    if (b.time === null) return 1
    return a.time.localeCompare(b.time)
  }
  return a.createdAt.localeCompare(b.createdAt)
}

/** Alert keys already written to the Log (cross-device dedupe). */
export function firedAlertKeys(logs: LogLike[]): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event === 'calendar_alert' && typeof log.metadata?.alertKey === 'string') {
      set.add(log.metadata.alertKey)
    }
  }
  return set
}

/** Full alert schedule for one entry, ordered by fire time. */
export function scheduleFor(entry: CalendarEntry): ScheduledAlert[] {
  const mk = (stage: AlertStage, fireAt: number): ScheduledAlert => ({
    key: `${entry.id}:${stage}`,
    entryId: entry.id,
    stage,
    fireAt,
  })
  if (entry.time) {
    const t = entryMoment(entry.date, entry.time)
    return [
      mk('T-60', t - 60 * 60 * 1000),
      mk('T-15', t - 15 * 60 * 1000),
      mk('T-0', t),
    ]
  }
  return [
    mk('D-1', localAt(entry.date, -1, EVE_ALERT_HOUR)),
    mk('D-DAY', localAt(entry.date, 0, ALL_DAY_ALERT_HOUR)),
  ]
}

/**
 * Moment after which an unfired alert is no longer worth raising.
 * Timed stages: ALERT_STALE_MS after fire time. All-day stages (D-1, D-DAY):
 * valid until local midnight of the day they fire — opening the app at 15:00
 * still surfaces today's all-day entry.
 */
export function alertExpiry(alert: ScheduledAlert): number {
  if (alert.stage === 'D-1' || alert.stage === 'D-DAY') {
    const d = new Date(alert.fireAt)
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0).getTime()
  }
  return alert.fireAt + ALERT_STALE_MS
}

/**
 * Decide which alerts are due at `now`.
 *
 * For each open entry, every stage whose fireAt has passed and which has not
 * been fired is "due". Only the LATEST due stage is fired (a laptop waking up
 * at T-5 should not spit out T-60 and T-15 as well); earlier due stages are
 * returned in `retire` so the caller can mark them handled without noise.
 * A latest stage past its expiry (see alertExpiry) is retired too — no
 * alarms for meetings that ended hours ago.
 */
export function dueAlerts(
  entries: CalendarEntry[],
  fired: Set<string>,
  now: number
): { fire: ScheduledAlert[]; retire: ScheduledAlert[] } {
  const fire: ScheduledAlert[] = []
  const retire: ScheduledAlert[] = []
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const due = scheduleFor(entry).filter(a => a.fireAt <= now && !fired.has(a.key))
    if (due.length === 0) continue
    const latest = due[due.length - 1]
    retire.push(...due.slice(0, -1))
    if (now > alertExpiry(latest)) retire.push(latest)
    else fire.push(latest)
  }
  fire.sort((a, b) => a.fireAt - b.fireAt)
  return { fire, retire }
}

/** Next open entry whose moment (or end-of-day, for all-day) is still ahead. */
export function nextEntry(entries: CalendarEntry[], now: number): CalendarEntry | null {
  let best: CalendarEntry | null = null
  let bestAt = Infinity
  for (const e of entries) {
    if (e.status !== 'open') continue
    const at = entryMoment(e.date, e.time)
    const horizon = e.time ? at : localAt(e.date, 1, 0) // all-day lives until midnight
    if (horizon <= now) continue
    if (at < bestAt) {
      best = e
      bestAt = at
    }
  }
  return best
}

/** T-minus string. Future → "T-02:14:05" / "T-3D 04H"; past → "T+00:04:12". */
export function formatCountdown(targetMs: number, now: number): string {
  const diff = targetMs - now
  const sign = diff >= 0 ? '-' : '+'
  const abs = Math.abs(diff)
  const totalSec = Math.floor(abs / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  const p = (n: number) => String(n).padStart(2, '0')
  if (days > 0) return `T${sign}${days}D ${p(hours)}H`
  return `T${sign}${p(hours)}:${p(mins)}:${p(secs)}`
}

/** Military date-time group, e.g. "191430Z DEC 26" (UTC). */
export function militaryDTG(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  return `${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}Z ${months[d.getUTCMonth()]} ${p(d.getUTCFullYear() % 100)}`
}

/** Short stable call-sign for an entry, e.g. "CAL-7F3A". */
export function callSign(entryId: string): string {
  const hex = entryId.replace(/[^0-9a-f]/gi, '').slice(-4).toUpperCase()
  return `CAL-${hex || '0000'}`
}

export const STAGE_LABEL: Record<AlertStage, string> = {
  'D-1': 'D-1 · TOMORROW',
  'D-DAY': 'D-DAY · TODAY',
  'T-60': 'T-60 MIN',
  'T-15': 'T-15 MIN',
  'T-0': 'T-0 · NOW',
}

/** Priority tier drives toast emphasis. */
export function stagePriority(stage: AlertStage): 'FLASH' | 'IMMEDIATE' | 'ROUTINE' {
  if (stage === 'T-0' || stage === 'D-DAY') return 'FLASH'
  if (stage === 'T-15') return 'IMMEDIATE'
  return 'ROUTINE'
}
