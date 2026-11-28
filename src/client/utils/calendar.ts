/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar core — pure, dependency-free.
 *
 * The Log is the single source of truth. Three event types make up the
 * calendar ledger:
 *   calendar_entry   — a scheduled item (date, optional HH:mm, type, text)
 *   calendar_status  — a status transition for an entry (done / cancelled / open)
 *   calendar_alert   — an alert that fired for an entry (T-15 / T-0 / D-DAY)
 *
 * State is derived by replaying the ledger in createdAt order, so the
 * calendar can be rebuilt on any device from the Log alone.
 */

export type CalEntryType = 'note' | 'task' | 'call'
export type CalStatus = 'open' | 'done' | 'cancelled'
export type CalAlertStage = 'T-15' | 'T-0' | 'D-DAY'

export const CAL_ENTRY_TYPES: CalEntryType[] = ['note', 'task', 'call']
export const CAL_EVENTS = ['calendar_entry', 'calendar_status', 'calendar_alert'] as const

export type CalLedgerLog = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export type CalEntry = {
  id: string
  date: string // YYYY-MM-DD (local)
  time: string | null // HH:mm (local) or null = all-day
  text: string
  type: CalEntryType
  status: CalStatus
  createdAt: number
}

export type CalAlert = {
  key: string // `${entryId}:${stage}`
  entryId: string
  stage: CalAlertStage
  at: number // ms epoch the stage triggered
  target: number // ms epoch of the entry itself
  entry: CalEntry
}

export type CalState = {
  entries: CalEntry[]
  fired: Set<string>
}

/** Lead time for the pre-alert on timed entries. */
export const PRE_ALERT_MS = 15 * 60 * 1000
/** A T-0 alert still fires if the app opens up to this long after the entry time. */
export const T0_GRACE_MS = 6 * 60 * 60 * 1000
/** All-day entries alert at this local hour on their date. */
export const DDAY_HOUR = 8

const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const isValidDate = (s: unknown): s is string =>
  typeof s === 'string' && DATE_RE.test(s)
export const isValidTime = (s: unknown): s is string =>
  typeof s === 'string' && TIME_RE.test(s)

/**
 * Lenient time parsing for the entry form.
 * Accepts "9", "930", "0930", "9:30", "21:05", "9:30pm", "9pm". Empty → null.
 * Returns undefined when the input is non-empty but invalid.
 */
export function parseTimeInput(raw: string): string | null | undefined {
  const s = raw.trim().toLowerCase().replace(/\s+/g, '')
  if (!s) return null
  const m = s.match(/^(\d{1,2})(?::?(\d{2}))?(am|pm|a|p)?$/)
  if (!m) return undefined
  let h = parseInt(m[1], 10)
  const min = m[2] ? parseInt(m[2], 10) : 0
  const mer = m[3]
  if (mer) {
    if (h < 1 || h > 12) return undefined
    const pm = mer.startsWith('p')
    if (h === 12) h = pm ? 12 : 0
    else if (pm) h += 12
  }
  if (h > 23 || min > 59) return undefined
  return `${pad2(h)}:${pad2(min)}`
}

function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`
}

function toMs(d: string | Date): number {
  const t = typeof d === 'string' ? Date.parse(d) : d.getTime()
  return Number.isFinite(t) ? t : 0
}

/** Local wall-clock timestamp for an entry (00:00 for all-day). */
export function entryTimestamp(entry: Pick<CalEntry, 'date' | 'time'>): number {
  const [y, mo, d] = entry.date.split('-').map(Number)
  const [h, mi] = entry.time ? entry.time.split(':').map(Number) : [0, 0]
  return new Date(y, mo - 1, d, h, mi, 0, 0).getTime()
}

export function localDateKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** Sort key: date, then timed entries by time, all-day entries first. */
export function compareEntries(a: CalEntry, b: CalEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  const at = a.time ?? ''
  const bt = b.time ?? ''
  if (at !== bt) return at < bt ? -1 : 1
  return a.createdAt - b.createdAt
}

/** Replay the ledger into current calendar state. */
export function reduceCalendar(logs: CalLedgerLog[]): CalState {
  const sorted = [...logs].sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt))
  const byId = new Map<string, CalEntry>()
  const fired = new Set<string>()

  for (const log of sorted) {
    const md = log.metadata || {}
    if (log.event === 'calendar_entry') {
      const text = String(md.text || '').trim()
      if (!isValidDate(md.date) || !text) continue
      const type: CalEntryType = CAL_ENTRY_TYPES.includes(md.entryType)
        ? md.entryType
        : 'note'
      byId.set(log.id, {
        id: log.id,
        date: md.date,
        time: isValidTime(md.time) ? md.time : null,
        text,
        type,
        status: 'open',
        createdAt: toMs(log.createdAt),
      })
    } else if (log.event === 'calendar_status') {
      const entry = byId.get(md.entryId)
      if (entry && (md.status === 'open' || md.status === 'done' || md.status === 'cancelled')) {
        entry.status = md.status
      }
    } else if (log.event === 'calendar_alert') {
      if (md.entryId && md.stage) fired.add(`${md.entryId}:${md.stage}`)
    }
  }

  return {
    entries: Array.from(byId.values()).sort(compareEntries),
    fired,
  }
}

/** Alert stages that are due right now and have not fired yet. */
export function computeDueAlerts(
  entries: CalEntry[],
  now: number,
  fired: Set<string>
): CalAlert[] {
  const due: CalAlert[] = []
  const today = localDateKey(now)

  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const target = entryTimestamp(entry)

    if (entry.time) {
      const t0Key = `${entry.id}:T-0`
      const preKey = `${entry.id}:T-15`
      if (now >= target) {
        if (now < target + T0_GRACE_MS && !fired.has(t0Key)) {
          due.push({ key: t0Key, entryId: entry.id, stage: 'T-0', at: target, target, entry })
        }
      } else if (now >= target - PRE_ALERT_MS && !fired.has(preKey)) {
        due.push({
          key: preKey,
          entryId: entry.id,
          stage: 'T-15',
          at: target - PRE_ALERT_MS,
          target,
          entry,
        })
      }
    } else if (entry.date === today) {
      const key = `${entry.id}:D-DAY`
      const at = target + DDAY_HOUR * 60 * 60 * 1000
      if (now >= at && !fired.has(key)) {
        due.push({ key, entryId: entry.id, stage: 'D-DAY', at, target, entry })
      }
    }
  }

  return due.sort((a, b) => a.at - b.at)
}

/** ms until the next alert stage would trigger, or null if none pending. */
export function msUntilNextAlert(
  entries: CalEntry[],
  now: number,
  fired: Set<string>
): number | null {
  let best: number | null = null
  const consider = (at: number) => {
    if (at > now && (best === null || at - now < best)) best = at - now
  }
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    const target = entryTimestamp(entry)
    if (entry.time) {
      if (!fired.has(`${entry.id}:T-15`)) consider(target - PRE_ALERT_MS)
      if (!fired.has(`${entry.id}:T-0`)) consider(target)
    } else if (!fired.has(`${entry.id}:D-DAY`)) {
      consider(target + DDAY_HOUR * 60 * 60 * 1000)
    }
  }
  return best
}

/** Next open timed entry at or after `now` (for the widget's countdown line). */
export function nextTimedEntry(entries: CalEntry[], now: number): CalEntry | null {
  let best: CalEntry | null = null
  let bestT = Infinity
  for (const e of entries) {
    if (e.status !== 'open' || !e.time) continue
    const t = entryTimestamp(e)
    if (t >= now && t < bestT) {
      best = e
      bestT = t
    }
  }
  return best
}

/** "T-01:14:05" before the target, "T+00:03:10" after it. */
export function formatCountdown(target: number, now: number): string {
  const diff = target - now
  const sign = diff >= 0 ? '-' : '+'
  const total = Math.floor(Math.abs(diff) / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `T${sign}${pad2(h)}:${pad2(m)}:${pad2(s)}`
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** Military date-time group in local time, e.g. "281430L NOV 26". */
export function formatDTG(ms: number): string {
  const d = new Date(ms)
  return `${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}L ${MONTHS[d.getMonth()]} ${pad2(d.getFullYear() % 100)}`
}

export const STAGE_LABEL: Record<CalAlertStage, string> = {
  'T-15': 'T-MINUS 15',
  'T-0': 'EXECUTE',
  'D-DAY': 'D-DAY',
}
