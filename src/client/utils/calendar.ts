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
 *   calendar_entry  — metadata { date: 'YYYY-MM-DD', time?: 'HH:mm', at?: ISO, text, entryType, lead? }
 *   calendar_status — metadata { entryId, status: 'done' | 'cancelled', text, date, time? }
 *   calendar_alert  — metadata { entryId, stage: 'day' | 't15' | 't0' | 'missed', rev?, text, date, time?, dtg }
 *   calendar_edit   — metadata { entryId, text, date, time?, at?, reason: 'edit' | 'snooze' }
 *   calendar_track  — time tracking, see the v6 section at the end of this file
 *
 * Edits are event-sourced: the latest calendar_edit per entry wins. A schedule
 * change (date/time) bumps the entry's `rev`, which is part of the alert dedup
 * key — so a rescheduled entry alerts again at its new time, exactly once.
 *
 * v7: an entry with metadata.repeat (see REPEATS) is a series. It expands into one
 * CalendarEntry per day, id `<entry id>#<YYYY-MM-DD>`, so statuses, edits, alerts and runs
 * all apply to that day only. See the v7 section at the end of this file.
 *
 * v9: `lead` is the early alert in minutes before a timed entry (0 = only at T-0). Rows without
 * it mean 15. The early stage keeps its stored name 't15' whatever the lead, so old alerts still count.
 *
 * v10: calendar_entry rows carry `key`, one per submitted form, so a repeated save returns the same row.
 *
 * v14: monthly and yearly series. A month too short for the day uses its last day.
 *
 * v15: an entry whose time had already passed when it was set raises no T-0 alert.
 *
 * v11: a one-off timed entry is a fixed moment (`at`). Its date and time are shown in the zone the
 * device is in now, so the row always matches the alert. A repeat stays on the wall clock.
 *
 * v4: MISSED — if no LOT tab was open during a timed entry's T-0 window, the
 * next app open logs one `missed` alert (IMMEDIATE) instead of staying silent.
 * Open tasks/calls whose time has passed surface as OVERDUE in the widget.
 */

export type EntryType = 'note' | 'task' | 'call'
export type EntryStatus = 'open' | 'done' | 'cancelled'
export type AlertStage = 'day' | 't15' | 't0' | 'missed' | 'clock'
export type Repeat = 'daily' | 'weekly' | 'monthly' | 'yearly'

export type CalendarEntry = {
  id: string
  date: string // YYYY-MM-DD, in the device's current time zone
  time: string | null // HH:mm, in the device's current time zone
  at: number | null // absolute ms epoch for timed entries
  /** Early alert, minutes before `at`. 0 = none. */
  lead: number
  text: string
  type: EntryType
  status: EntryStatus
  createdAt: number
  /** Id of the edit that last changed the schedule ('' = original schedule). */
  rev: string
  /** Latest schedule change was a snooze — T-15 is suppressed for this revision. */
  snoozed: boolean
  /** Number of edits applied (text or schedule). */
  edits: number
  /** When the current schedule was set (entry createdAt, or the rev edit's createdAt). */
  scheduledAt: number
  /** Repeating entries: id of the series row and the repeat rule. null for one-off entries. */
  seriesId: string | null
  repeat: Repeat | null
}

export type EditReason = 'edit' | 'snooze'

export type CalendarLogLike = {
  id: string
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: string | Date
}

export const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']

export const DAY_ALERT_HOUR = 8 // all-day entries alert at 08:00 local
export const LEADS = [0, 5, 15, 60] // early alert choices, minutes before
export const DEFAULT_LEAD = 15
export const T0_GRACE_MS = 60 * 60 * 1000 // T-0 still fires up to 60 min late
/** An entry set for longer ago than this was written down afterwards. Less may be two clocks that differ. */
export const PAST_ENTRY_MS = 5 * 60 * 1000
export const ALERT_STAGES: AlertStage[] = ['day', 't15', 't0', 'missed', 'clock']
export const MISSED_LOOKBACK_MS = 7 * 24 * 3600 * 1000 // MISSED / OVERDUE look back 7 days
export const SNOOZE_MS = 10 * 60 * 1000 // SNOOZE re-arms T-0 ten minutes out

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const isLead = (v: unknown): v is number => LEADS.includes(v as number)

/** Military name of a lead time: T-0, T-5, T-15, T-60. */
export const leadLabel = (lead: number) => `T-${lead}`

/** The early alert has not opened yet, so changing the lead can still set a new one. */
const leadAhead = (at: number | null, lead: number, sinceMs: number) =>
  at !== null && at - lead * 60_000 > sinceMs

export const pad2 = (n: number) => String(n).padStart(2, '0')

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** Changes when the local day or the time zone does: entries must then be built again. */
export const localDayKey = (d: Date) => `${toDateKey(d)}|${d.getTimezoneOffset()}`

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

/**
 * Build entries from raw calendar logs; latest calendar_status per entry wins.
 * Series are expanded up to `through` (YYYY-MM-DD), and always at least REPEAT_AHEAD_DAYS past `now`.
 */
export function buildEntries(
  logs: CalendarLogLike[],
  now: Date = new Date(),
  through = ''
): CalendarEntry[] {
  const seriesEnds = getSeriesEnds(logs)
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

  // Edits, oldest first, grouped per entry.
  const editsById = new Map<string, CalendarLogLike[]>()
  for (const log of logs) {
    if (log.event !== 'calendar_edit') continue
    const entryId = log.metadata?.entryId
    if (!entryId) continue
    const list = editsById.get(entryId) || []
    list.push(log)
    editsById.set(entryId, list)
  }
  for (const list of editsById.values()) list.sort((a, b) => ms(a.createdAt) - ms(b.createdAt))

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
    const entry: CalendarEntry = {
      id: log.id,
      date,
      time,
      at,
      ...localParts(at),
      lead: isLead(log.metadata.lead) ? log.metadata.lead : DEFAULT_LEAD,
      text,
      type,
      status: statusById.get(log.id)?.status ?? 'open',
      createdAt: ms(log.createdAt),
      rev: '',
      snoozed: false,
      edits: 0,
      scheduledAt: ms(log.createdAt),
      seriesId: null,
      repeat: null,
    }
    const days = isRepeat(log.metadata.repeat)
      ? repeatDates(date, log.metadata.repeat, now, through)
      : [null]
    for (const day of days) {
      const item = { ...entry }
      if (day) {
        item.id = `${log.id}#${day}`
        item.date = day
        // A repeat means the same wall-clock time every day, across DST and time zones.
        item.at = time ? parseLocal(day, time)?.getTime() ?? null : null
        item.status = statusById.get(item.id)?.status ?? 'open'
        item.seriesId = log.id
        item.repeat = log.metadata.repeat
        // Ended series: later days disappear, except those already handled.
        const end = seriesEnds.get(log.id)
        if (end && day >= end && item.status !== 'done') continue
      }
      const edits = editsById.get(item.id) || []
      if (!day) edits.forEach((edit) => applyEdit(item, edit))
      else {
        // Day edits and series edits apply in the order they were made: the latest wins.
        const later = item.status === 'open' ? (editsById.get(log.id) || []).filter((e) => day >= e.metadata?.editFrom) : []
        for (const edit of [...edits, ...later].sort((a, b) => ms(a.createdAt) - ms(b.createdAt))) {
          if (edit.metadata?.editFrom) applySeriesEdit(item, day, edit)
          else applyEdit(item, edit)
        }
      }
      entries.push(item)
    }
  }
  return entries.sort(compareEntries)
}

/** Date and time of a moment on this device's clock. Nothing for all-day entries. */
const localParts = (at: number | null) =>
  at === null ? {} : { date: toDateKey(new Date(at)), time: toTimeKey(new Date(at)) }

/** The edit left date and time as the form showed them (a rename, or a new early alert). */
const keepsSchedule = (m: Record<string, any>) =>
  m.reason !== 'snooze' && !!m.from && m.from.date === m.date && (m.from.time || null) === (m.time || null)

/** Apply one calendar_edit row to an entry in place. Invalid fields are ignored. */
function applyEdit(entry: CalendarEntry, edit: CalendarLogLike): void {
  const m = edit.metadata || {}
  // A snooze only moves the time; its copy of the text must not undo a later rename.
  const nextText =
    m.reason !== 'snooze' && typeof m.text === 'string' && m.text.trim() ? m.text.trim() : entry.text
  const keep = keepsSchedule(m)
  let nextDate = !keep && typeof m.date === 'string' && DATE_RE.test(m.date) ? m.date : entry.date
  let nextTime: string | null = entry.time
  if (keep) {
    // A rename must never move the entry, wherever it was made.
  } else if (m.time === null || m.time === '') nextTime = null
  else if (typeof m.time === 'string' && TIME_RE.test(m.time)) nextTime = m.time
  if (!parseLocal(nextDate, nextTime)) return

  let nextAt: number | null = keep ? entry.at : null
  if (nextTime && !keep) {
    const iso = typeof m.at === 'string' ? Date.parse(m.at) : NaN
    nextAt = Number.isFinite(iso) ? iso : parseLocal(nextDate, nextTime)?.getTime() ?? null
    if (nextAt !== null) {
      nextDate = toDateKey(new Date(nextAt))
      nextTime = toTimeKey(new Date(nextAt))
    }
  }
  const nextLead = isLead(m.lead) ? m.lead : entry.lead
  const scheduleChanged =
    nextDate !== entry.date ||
    nextTime !== entry.time ||
    nextAt !== entry.at ||
    (nextLead !== entry.lead && leadAhead(nextAt, nextLead, ms(edit.createdAt)))
  entry.text = nextText
  entry.date = nextDate
  entry.time = nextTime
  entry.at = nextAt
  entry.lead = nextLead
  entry.edits += 1
  if (scheduleChanged) {
    entry.rev = edit.id
    entry.snoozed = m.reason === 'snooze'
    entry.scheduledAt = ms(edit.createdAt)
  }
}

/**
 * Apply a series edit to one of its days. Only the fields in `set` change, so renaming a
 * series leaves a day that was moved on its own where it is.
 */
function applySeriesEdit(entry: CalendarEntry, day: string, edit: CalendarLogLike): void {
  const set = edit.metadata?.set || {}
  if (typeof set.text === 'string' && set.text.trim()) entry.text = set.text.trim()
  entry.edits += 1
  const leadChanged = isLead(set.lead) && set.lead !== entry.lead
  if (leadChanged) entry.lead = set.lead
  const hasTime = set.time === null || (typeof set.time === 'string' && TIME_RE.test(set.time))
  // A snooze may have pushed the day past midnight; a new time puts it back on its own day.
  const date = hasTime && entry.snoozed ? day : entry.date
  if (hasTime && (date !== entry.date || set.time !== entry.time)) {
    entry.date = date
    entry.time = set.time
    entry.at = set.time ? parseLocal(date, set.time)?.getTime() ?? null : null
  } else if (!leadChanged || !leadAhead(entry.at, entry.lead, ms(edit.createdAt))) return
  entry.rev = edit.id
  entry.snoozed = false
  entry.scheduledAt = ms(edit.createdAt)
}

/** Snooze target: T-0 re-armed SNOOZE_MS from now (or from the event, if still ahead). */
export function snoozeTarget(e: CalendarEntry, now: Date): Date {
  const base = Math.max(now.getTime(), e.at ?? now.getTime())
  const d = new Date(base + SNOOZE_MS)
  d.setSeconds(0, 0)
  return d
}

export const toTimeKey = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`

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

/**
 * Open entries from today onward, a series once. Timed entries drop off 60 min after their
 * time, also across midnight: 23:30 stays listed until 00:30, when it turns overdue.
 */
export function getUpcoming(entries: CalendarEntry[], now: Date, limit = 10): CalendarEntry[] {
  const todayKey = toDateKey(now)
  const t = now.getTime()
  const seen = new Set<string>()
  return entries
    .filter((e) => e.status === 'open')
    .filter((e) => (e.at === null ? e.date >= todayKey : e.date > todayKey || e.at + T0_GRACE_MS > t))
    .filter((e) => !e.seriesId || (!seen.has(e.seriesId) && !!seen.add(e.seriesId)))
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
  if (stage === 'clock') return null // belongs to a run, not a schedule
  if (stage === 'day') {
    if (e.at !== null) return null
    const open = parseLocal(e.date, `${pad2(DAY_ALERT_HOUR)}:00`)
    const close = parseLocal(e.date, '23:59')
    if (!open || !close) return null
    return [open.getTime(), close.getTime() + 60_000]
  }
  if (e.at === null) return null
  if (stage === 't15') return [e.at - e.lead * 60_000, e.at]
  if (stage === 'missed') return [e.at + T0_GRACE_MS, e.at + MISSED_LOOKBACK_MS]
  return [e.at, e.at + T0_GRACE_MS]
}

const ROUTINE_AUTOHIDE_MS = 30_000
const PRIORITY_AUTOHIDE_MS = 120_000

/**
 * A ROUTINE / PRIORITY alert may leave the screen: it was in view long enough, or its moment
 * is over (T-0 reached, day ended). `seenSince` is null while the tab is hidden.
 */
export function alertExpired(
  e: CalendarEntry,
  stage: AlertStage,
  firedAt: number,
  seenSince: number | null,
  nowMs: number
): boolean {
  const w = stageWindow(e, stage)
  if (w && nowMs >= w[1]) return true
  if (seenSince === null) return false
  return nowMs - Math.max(firedAt, seenSince) >= (stage === 'day' ? ROUTINE_AUTOHIDE_MS : PRIORITY_AUTOHIDE_MS)
}

/** Dedup key. rev '' keeps the v2 format so alerts fired before edits existed still count. */
export const alertKey = (entryId: string, stage: AlertStage, rev = '') =>
  rev ? `${entryId}@${rev}:${stage}` : `${entryId}:${stage}`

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
  const superseded = getSuperseded(entries, now)
  for (const e of entries) {
    if (e.status !== 'open') continue
    for (const stage of ['missed', 't0', 't15', 'day'] as AlertStage[]) {
      if (stage === 't15' && e.snoozed) continue // snoozed: only the re-armed T-0
      if (stage === 't0' && e.at !== null && e.scheduledAt - e.at > PAST_ENTRY_MS) continue
      if (stage === 'missed') {
        // Only a real miss: scheduled before it happened, and T-0 never fired for this rev.
        if (e.at === null || e.at <= e.scheduledAt || superseded.has(e.id)) continue
        if (fired.has(alertKey(e.id, 't0', e.rev))) continue
      }
      const w = stageWindow(e, stage)
      if (!w) continue
      if (t < w[0] || t >= w[1]) continue
      // Most advanced stage in window wins; if already fired, nothing else for this entry.
      if (!fired.has(alertKey(e.id, stage, e.rev))) due.push({ entry: e, stage })
      break
    }
  }
  return due
}

/** The next moment any alert opens, so it can fire on time instead of at the next poll. */
export function nextAlertAt(entries: CalendarEntry[], nowMs: number): number | null {
  let next = Infinity
  for (const e of entries) {
    if (e.status !== 'open') continue
    for (const stage of ['t0', 't15', 'day'] as AlertStage[]) {
      if (stage === 't15' && e.snoozed) continue
      const opens = stageWindow(e, stage)?.[0]
      if (opens !== undefined && opens > nowMs && opens < next) next = opens
    }
  }
  return next === Infinity ? null : next
}

/**
 * Open tasks/calls whose time has passed (timed: after the T-0 grace; all-day: after the day),
 * within the lookback window. A series shows only its latest passed day. Notes never go overdue. Oldest first.
 */
export function getOverdue(entries: CalendarEntry[], now: Date, limit = 5): CalendarEntry[] {
  const t = now.getTime()
  const todayKey = toDateKey(now)
  const floorKey = toDateKey(new Date(t - MISSED_LOOKBACK_MS))
  const superseded = getSuperseded(entries, now)
  return entries
    .filter((e) => !superseded.has(e.id))
    .filter((e) => e.status === 'open' && e.type !== 'note' && e.date >= floorKey)
    .filter((e) => (e.at !== null ? e.at + T0_GRACE_MS <= t : e.date < todayKey))
    .slice(-limit)
}

/** How long another device's Log row does not yet silence the same alert here. */
export const SHARED_ALERT_MS = 2 * 60 * 1000

/**
 * Collect fired alert keys from calendar_alert logs. With `nowMs`, a T-minus or T-0 alert logged within
 * the last two minutes is left out: it may come from another device nobody is looking at, so each
 * device shows it once. What this device already showed is in its own ledger; the Log keeps one row.
 */
export function firedFromLogs(logs: CalendarLogLike[], nowMs = Infinity): Set<string> {
  const set = new Set<string>()
  for (const log of logs) {
    if (log.event !== 'calendar_alert') continue
    const { entryId, stage, rev } = log.metadata || {}
    const recent = nowMs - ms(log.createdAt) < SHARED_ALERT_MS
    if (recent && stage === 't0') set.add(alertKey(entryId, 'missed', typeof rev === 'string' ? rev : '')) // not missed
    if (recent && (stage === 't0' || stage === 't15')) continue
    if (entryId && ALERT_STAGES.includes(stage)) {
      set.add(alertKey(entryId, stage, typeof rev === 'string' ? rev : ''))
    }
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
  missed: 'IMMEDIATE',
  clock: 'PRIORITY',
}

export const STAGE_LABEL: Record<AlertStage, string> = {
  day: 'DAY-OF',
  t15: 'T-15',
  t0: 'T-0',
  missed: 'MISSED',
  clock: 'CLOCK CHECK',
}

/** Stage name as shown: the early alert carries the entry's own lead time. */
export const stageLabel = (stage: AlertStage, lead: number) =>
  stage === 't15' ? leadLabel(lead) : STAGE_LABEL[stage]

export const TYPE_CODE: Record<EntryType, string> = {
  note: 'NOTE',
  task: 'TASK',
  call: 'CALL',
}

/** Overdue readout: T+02:13 within a day, T+3D after. All-day entries count from end of day. */
export function formatOverdue(e: CalendarEntry, now: Date): string {
  const since = e.at !== null ? e.at : (parseLocal(e.date)?.getTime() ?? now.getTime()) + 86_400_000
  const mins = Math.max(0, Math.floor((now.getTime() - since) / 60_000))
  if (mins >= 1440) return `T+${Math.floor(mins / 1440)}D`
  return `T+${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`
}

/** ', 2028' for a day outside the current year, else nothing. Follows a short date such as 'Thu, Jan 6'. */
export const yearSuffix = (date: string, now: Date): string =>
  date.slice(0, 4) === String(now.getFullYear()) ? '' : `, ${date.slice(0, 4)}`

/** One-line Log text for a fired alert. */
export function alertLogText(e: CalendarEntry, stage: AlertStage, now: Date): string {
  const when = e.time ? ` · ${e.time}` : ''
  return `[${STAGE_PRIORITY[stage]}] ${stageLabel(stage, e.lead)} · ${TYPE_CODE[e.type]}: ${e.text}${when} · DTG ${formatDTG(now)}`
}

/** One-line Log text for an edit / reschedule / snooze. */
export function editLogText(before: CalendarEntry, after: { text: string; date: string; time: string | null; lead?: number }, reason: EditReason, now: Date): string {
  const verb = reason === 'snooze' ? 'SNOOZED' : before.date !== after.date || before.time !== after.time ? 'RESCHEDULED' : 'AMENDED'
  const from = `${before.date}${before.time ? ` ${before.time}` : ''}`
  const to = `${after.date}${after.time ? ` ${after.time}` : ''}`
  const move = from !== to ? ` · ${from} → ${to}` : ''
  const lead = after.time && after.lead !== undefined && after.lead !== before.lead ? ` · alert ${leadLabel(after.lead)}` : ''
  return `[${verb}] ${TYPE_CODE[before.type]}: ${after.text}${move}${lead} · DTG ${formatDTG(now)}`
}

// ── v6: time tracking ───────────────────────────────────────────────────────
//
// calendar_track — metadata { entryId, action: 'start', at: ISO, text, entryType }
//                | metadata { entryId, action: 'stop', trackId, startedAt, endedAt, sec, discarded?, stoppedAt?, … }
//
// `stoppedAt` (HH:mm, v10) marks an end time entered by hand for a clock that was left running.
//
// `trackId` is the Log id of the start row. A stop row carries the whole run, so totals
// never depend on the start row being in the feed. One clock runs at a time.

export type Run = {
  id: string
  entryId: string
  text: string
  type: EntryType
  startedAt: number
  /** null while the clock is running. */
  endedAt: number | null
  discarded: boolean
}

/**
 * Tracked runs, oldest first. A start without a stop is still running — unless a later
 * start or a Done / Cancel on its entry ended it (two devices, or a stop that never saved).
 */
export function buildRuns(logs: CalendarLogLike[]): Run[] {
  const runs = new Map<string, Run>()
  const closings: { entryId: string; at: number }[] = []
  const stopped = new Set<string>()
  /** When each run reached the server. Closings are compared with this: device clocks can be minutes off. */
  const loggedAt = new Map<string, number>()
  for (const log of logs) {
    const m = log.metadata || {}
    if (log.event === 'calendar_status' && (m.status === 'done' || m.status === 'cancelled')) {
      closings.push({ entryId: m.entryId, at: ms(log.createdAt) })
    }
    if (log.event !== 'calendar_track' || typeof m.entryId !== 'string') continue
    const isStop = m.action === 'stop'
    const id = isStop ? m.trackId : log.id
    if (typeof id !== 'string' || (!isStop && (m.action !== 'start' || stopped.has(id)))) continue
    const startedAt = Date.parse(isStop ? m.startedAt : m.at)
    const endedAt = isStop ? Date.parse(m.endedAt) : null
    if (!Number.isFinite(startedAt) || (isStop && !Number.isFinite(endedAt))) continue
    if (isStop) stopped.add(id)
    else loggedAt.set(id, ms(log.createdAt))
    runs.set(id, {
      id,
      entryId: m.entryId,
      text: String(m.text || ''),
      type: ENTRY_TYPES.includes(m.entryType) ? m.entryType : 'task',
      startedAt,
      endedAt: endedAt === null ? null : Math.max(startedAt, endedAt),
      discarded: isStop && m.discarded === true,
    })
  }
  const list = [...runs.values()].sort((a, b) => a.startedAt - b.startedAt)
  list.forEach((run, i) => {
    if (run.endedAt !== null) return
    const ends = closings.filter((c) => (c.entryId === run.entryId || c.entryId === seriesIdOf(run.entryId)) && c.at >= (loggedAt.get(run.id) ?? run.startedAt)).map((c) => Math.max(c.at, run.startedAt))
    if (list[i + 1]) ends.push(list[i + 1].startedAt)
    if (ends.length) run.endedAt = Math.min(...ends)
  })
  return list
}

export const getActiveRun = (runs: Run[]): Run | null => runs.find((r) => r.endedAt === null) ?? null

/** Tracked ms inside [from, to) — a run across midnight counts only its part of the day. */
export function trackedMs(runs: Run[], nowMs: number, from = -Infinity, to = Infinity): number {
  return runs.reduce((sum, r) => {
    if (r.discarded) return sum
    return sum + Math.max(0, Math.min(r.endedAt ?? nowMs, to) - Math.max(r.startedAt, from))
  }, 0)
}

/** Tracked ms on the local calendar day of `now`. */
export function trackedToday(runs: Run[], now: Date): number {
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
  return trackedMs(runs, now.getTime(), from, to)
}

/** Tracked ms in the local week of `now`, Monday to Sunday. */
export function trackedThisWeek(runs: Run[], now: Date): number {
  const monday = now.getDate() - ((now.getDay() + 6) % 7)
  const from = new Date(now.getFullYear(), now.getMonth(), monday).getTime()
  const to = new Date(now.getFullYear(), now.getMonth(), monday + 7).getTime()
  return trackedMs(runs, now.getTime(), from, to)
}

/** Elapsed readout HH:MM:SS. Hours keep counting past 24. */
export function formatElapsed(elapsedMs: number): string {
  const s = Math.max(0, Math.floor(elapsedMs / 1000))
  return `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`
}

/**
 * End time for a clock that was left running: the first HH:mm after its start.
 * null if that moment has not come yet, or the time is invalid.
 */
export function resolveStopAt(run: Run, time: string, nowMs: number): number | null {
  const start = new Date(run.startedAt)
  for (const day of [0, 1]) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + day)
    const end = parseLocal(toDateKey(date), time)?.getTime()
    if (!time || end === undefined) return null
    if (end > run.startedAt) return end <= nowMs ? end : null
  }
  return null
}

/** A clock left running this long is probably forgotten: one CLOCK CHECK alert per run. */
export const LONG_CLOCK_MS = 4 * 3600 * 1000

export const isLongRun = (run: Run | null, nowMs: number): run is Run =>
  !!run && run.endedAt === null && nowMs - run.startedAt >= LONG_CLOCK_MS

export function clockLogText(run: Run, now: Date): string {
  return `[${STAGE_PRIORITY.clock}] ${STAGE_LABEL.clock} · ${TYPE_CODE[run.type]}: ${run.text} · ${formatElapsed(now.getTime() - run.startedAt)} · DTG ${formatDTG(now)}`
}

// ── v7: repeating entries ───────────────────────────────────────────────────
//
// calendar_entry  — metadata.repeat: 'daily' | 'weekly' | 'monthly' | 'yearly' (v14) makes the row a series starting on `date`
// calendar_status — { entryId: '<series id>#<day>', … } closes one day
//                 | { entryId: '<series id>', status: 'cancelled', endFrom: 'YYYY-MM-DD' } ends the series
// calendar_edit   — { entryId: '<series id>', editFrom: 'YYYY-MM-DD', set: { text?, time?, lead? } } (v8) changes
//                   that day and every later open day

export const REPEATS: Repeat[] = ['daily', 'weekly', 'monthly', 'yearly']
export const REPEAT_AHEAD_DAYS = 35
const REPEAT_BACK_DAYS = 400
/** Monthly / yearly: days built after today even past the horizon, so the next one is always listed. */
const REPEAT_MIN_AHEAD = 3
const DAY_MS = 86_400_000

export const isRepeat = (v: unknown): v is Repeat => REPEATS.includes(v as Repeat)

/** Log id of the calendar_entry row behind an entry id. */
export const seriesIdOf = (entryId: string) => entryId.split('#')[0]

// Day keys step in UTC so DST can never skip or repeat a day.
const dayNumber = (key: string) => Date.parse(`${key}T00:00:00Z`) / DAY_MS
const dayKey = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10)

function repeatDates(start: string, repeat: Repeat, now: Date, through: string): string[] {
  const first = dayNumber(start)
  if (!Number.isFinite(first)) return []
  const today = dayNumber(toDateKey(now))
  const last = Math.max(today + REPEAT_AHEAD_DAYS, DATE_RE.test(through) ? dayNumber(through) : 0)
  if (repeat === 'monthly' || repeat === 'yearly') return monthDates(start, repeat === 'yearly' ? 12 : 1, today, last)
  const step = repeat === 'weekly' ? 7 : 1
  const skip = Math.max(0, Math.ceil((today - REPEAT_BACK_DAYS - first) / step))
  const out: string[] = []
  for (let n = first + skip * step; n <= last; n += step) out.push(dayKey(n))
  // A series set to start beyond the horizon still shows its first day.
  return out.length ? out : [start]
}

/**
 * Same day every `step` months. A month too short for it uses its last day (31 → 30 → 28), always
 * counted from the start date, so the 31st comes back and 29 February returns in leap years.
 */
function monthDates(start: string, step: number, today: number, last: number): string[] {
  const [y, m, d] = start.split('-').map(Number)
  const out: string[] = []
  let ahead = 0
  for (let month = m - 1; ; month += step) {
    const lastDay = new Date(Date.UTC(y, month + 1, 0)).getUTCDate()
    const n = Date.UTC(y, month, Math.min(d, lastDay)) / DAY_MS
    if (n > last && ahead >= REPEAT_MIN_AHEAD) return out
    if (n > today) ahead++
    if (n >= today - REPEAT_BACK_DAYS) out.push(dayKey(n))
  }
}

/** First day no longer in the series, per ended series. The earliest end wins. */
function getSeriesEnds(logs: CalendarLogLike[]): Map<string, string> {
  const ends = new Map<string, string>()
  for (const log of logs) {
    const { entryId, endFrom } = log.metadata || {}
    if (log.event !== 'calendar_status' || typeof entryId !== 'string') continue
    if (typeof endFrom !== 'string' || !DATE_RE.test(endFrom)) continue
    const prev = ends.get(entryId)
    if (!prev || endFrom < prev) ends.set(entryId, endFrom)
  }
  return ends
}

/**
 * Days of a series that a later day has already overtaken. They no longer alert or count as
 * overdue: a week away from a daily entry reports one miss, not seven.
 */
function getSuperseded(entries: CalendarEntry[], now: Date): Set<string> {
  const t = now.getTime()
  const todayKey = toDateKey(now)
  const latest = new Map<string, string>()
  const passed: CalendarEntry[] = []
  for (const e of entries) {
    if (!e.seriesId || (e.at !== null ? e.at > t : e.date >= todayKey)) continue
    passed.push(e)
    // Ids of one series sort by day.
    if (e.id > (latest.get(e.seriesId) ?? '')) latest.set(e.seriesId, e.id)
  }
  return new Set(passed.filter((e) => latest.get(e.seriesId as string) !== e.id).map((e) => e.id))
}
