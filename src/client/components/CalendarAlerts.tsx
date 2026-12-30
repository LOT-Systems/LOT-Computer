/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * CalendarAlerts — app-root event watch.
 *
 * Mounted once next to <ConnectionStatus/> so alerts fire on every tab
 * (System unmounts when inactive). Every 15s, and at the exact moment the next
 * alert opens (v10), it computes due alerts from
 * /api/calendar, fires each exactly once (server log + local ledger dedup),
 * shows a terminal-style dispatch banner, writes a `calendar_alert` Log row,
 * and — if enabled — raises an OS notification.
 *
 * Stages: DAY-OF (ROUTINE, 08:00 for all-day) · early alert (PRIORITY) · T-0 (FLASH).
 * FLASH dispatches stay on screen until acknowledged.
 * PRIORITY / FLASH can be SNOOZED: T-0 re-arms 10 min out (logged as calendar_edit).
 *
 * v4: MISSED (IMMEDIATE) — a timed entry whose T-0 passed with no tab open is
 * reported once on the next open, and stays on screen until acknowledged.
 * The fire step runs under a cross-tab Web Lock so two open tabs can never
 * both log the same alert.
 *
 * v5: alert Log rows go through a persisted outbox and are re-sent until the
 * server confirms them. The server keeps one row per alert, so re-sends and
 * second devices never duplicate it. FLASH / MISSED alerts survive a reload
 * until acknowledged, and close themselves once the entry is done or moved.
 *
 * v6: START acknowledges the alert and starts the entry's clock (calendar_track).
 *
 * v7: CLOCK CHECK — a clock running for 4 hours asks once whether it was forgotten.
 *
 * v8: a series can be edited from a given day on (calendar_edit with editFrom).
 *
 * v9: the early alert is set per entry (T-0 / T-5 / T-15 / T-60) instead of a fixed T-15.
 *
 * v12: OS notifications go through the service worker, so they also work on phones, and close once
 * the alert is handled. An alert logged first by another device is still shown here. The tab title names a waiting alert. Past four alerts the rest are counted.
 *
 * v13: hidden tabs. Alerts are timed by a worker, so they fire on the second there too, and an
 * alert that hides by itself only starts counting once the tab is looked at.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { CalendarLog, useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import { isSoundOn } from '#client/stores/state'
import {
  $calendarSystemAlerts,
  AlertLogPayload,
  OPEN_ALERTS_KEY,
  clearAlertLog,
  holdOpenAlert,
  closeNotifications,
  raiseNotification,
  queueAlertLog,
  readLocalFired,
  readOpenAlerts,
  readOutbox,
  releaseOpenAlert,
  wakeAt,
  withFireLock,
  writeLocalFired,
} from '#client/stores/calendar'
import {
  ALERT_STAGES,
  AlertStage,
  CalendarEntry,
  EditReason,
  EntryStatus,
  leadLabel,
  stageLabel,
  STAGE_PRIORITY,
  TYPE_CODE,
  alertExpired,
  alertKey,
  alertLogText,
  Run,
  buildEntries,
  buildRuns,
  clockLogText,
  editLogText,
  firedFromLogs,
  formatDTG,
  formatElapsed,
  formatTMinus,
  getActiveRun,
  getDueAlerts,
  isLongRun,
  localDayKey,
  nextAlertAt,
  parseLocal,
  seriesIdOf,
  snoozeTarget,
  toDateKey,
  toTimeKey,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const OUTBOX_RETRY_MS = 60_000
const MAX_VISIBLE = 4
/** Stages that stay on screen until ACK. */
const STICKY: AlertStage[] = ['t0', 'missed', 'clock']

type LiveAlerts = Map<string, { entry: CalendarEntry; stage: AlertStage; run?: Run }>

/** Every alert that still means something: its entry is open and was not rescheduled. */
function liveAlerts(entries: CalendarEntry[], run: Run | null): LiveAlerts {
  const live: LiveAlerts = new Map()
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    for (const stage of ALERT_STAGES) live.set(alertKey(entry.id, stage, entry.rev), { entry, stage })
    if (run?.entryId === entry.id) live.set(alertKey(entry.id, 'clock', run.id), { entry, stage: 'clock', run })
  }
  return live
}

/** Drop alerts that are no longer live, and bring back unacknowledged ones lost to a reload. */
function reconcile(prev: Dispatch[], live: LiveAlerts): Dispatch[] {
  const next = prev.filter((d) => live.has(d.key))
  for (const { key, firedAt } of readOpenAlerts()) {
    const hit = live.get(key)
    if (hit && !next.some((d) => d.key === key)) next.push({ key, firedAt, ...hit })
  }
  const same = next.length === prev.length && next.every((d, i) => d === prev[i])
  return same ? prev : next
}

/** At most MAX_VISIBLE, newest last. One that waits for ACK is never pushed out by one that does not. */
function visibleOf(all: Dispatch[]): Dispatch[] {
  if (all.length <= MAX_VISIBLE) return all
  const sticky = all.filter((d) => STICKY.includes(d.stage))
  const rest = all.filter((d) => !STICKY.includes(d.stage))
  const picked = new Set([...rest, ...sticky].slice(-MAX_VISIBLE))
  return all.filter((d) => picked.has(d))
}

type Dispatch = {
  key: string
  entry: CalendarEntry
  stage: AlertStage
  firedAt: number
  /** CLOCK CHECK only: the run it is about. */
  run?: Run
  /** Last action (Done / Snooze) did not reach the server. */
  unsaved?: boolean
}

/**
 * Save a calendar log row and refresh the feeds. Resolves once the server has it.
 * Uses mutateAsync: with plain mutate(), react-query only runs the callbacks of the
 * latest call, so two quick saves would drop the first one's result.
 */
function useSaveCalendarLog() {
  const queryClient = useQueryClient()
  const { mutateAsync } = useCreateLog()
  return React.useCallback(
    async (payload: AlertLogPayload) => {
      const row = (await mutateAsync(payload)) as unknown as CalendarLog
      // Apply the saved row now, so a second click never acts on stale state.
      // Never seed a feed that has not loaded: alerts would fire against an empty ledger.
      const feed = queryClient.getQueryData<CalendarLog[]>(['/api/calendar'])
      if (feed && !feed.some((l) => l.id === row.id)) {
        queryClient.setQueryData<CalendarLog[]>(['/api/calendar'], [...feed, row])
      }
      queryClient.invalidateQueries(['/api/calendar'])
      queryClient.invalidateQueries(['/api/logs'])
    },
    [mutateAsync, queryClient]
  )
}

/**
 * Shared clock — logs calendar_track rows. One clock runs at a time: starting a second
 * entry stops the first. Rejects on failure; the clock then simply keeps running.
 */
export function useTrackTime() {
  const save = useSaveCalendarLog()
  const queryClient = useQueryClient()
  return React.useMemo(() => {
    const active = () =>
      getActiveRun(buildRuns(queryClient.getQueryData<CalendarLog[]>(['/api/calendar']) || []))

    /**
     * Pass `runId` to stop only that run, never one started since.
     * `endedAt` backdates the stop, for a clock that was left running.
     */
    const stop = async (discard = false, runId?: string, endedAt?: number): Promise<void> => {
      const run = active()
      if (!run || (runId && run.id !== runId)) return
      const now = new Date()
      const elapsed = Math.max(0, (endedAt ?? now.getTime()) - run.startedAt)
      const stoppedAt = endedAt === undefined ? null : toTimeKey(new Date(endedAt))
      await save({
        text: `[${discard ? 'DISCARDED' : 'TRACKED'}] ${TYPE_CODE[run.type]}: ${run.text} · ${formatElapsed(elapsed)}${stoppedAt ? ` · stopped at ${stoppedAt}` : ''} · DTG ${formatDTG(now)}`,
        event: 'calendar_track',
        metadata: {
          action: 'stop',
          trackId: run.id,
          entryId: run.entryId,
          text: run.text,
          entryType: run.type,
          startedAt: new Date(run.startedAt).toISOString(),
          endedAt: new Date(run.startedAt + elapsed).toISOString(),
          sec: Math.floor(elapsed / 1000),
          dtg: formatDTG(now),
          ...(discard ? { discarded: true } : {}),
          ...(stoppedAt ? { stoppedAt } : {}),
        },
      })
    }

    const start = async (entry: CalendarEntry): Promise<void> => {
      if (active()?.entryId === entry.id) return
      await stop()
      const now = new Date()
      await save({
        text: `[CLOCK ON] ${TYPE_CODE[entry.type]}: ${entry.text} · DTG ${formatDTG(now)}`,
        event: 'calendar_track',
        metadata: {
          action: 'start',
          entryId: entry.id,
          text: entry.text,
          entryType: entry.type,
          at: now.toISOString(),
          dtg: formatDTG(now),
        },
      })
    }

    /** Stop the clock if it runs on this entry, or on any day of this series. */
    const stopFor = async (id: string) => {
      const running = active()?.entryId
      if (running && (running === id || seriesIdOf(running) === id)) await stop()
    }
    return { start, stop, stopFor }
  }, [save, queryClient])
}

/**
 * Shared status mutation (Done / Cancel / Reopen) — logs a calendar_status row. Rejects on failure.
 * Closing an entry stops its clock first.
 */
export function useSetEntryStatus() {
  const save = useSaveCalendarLog()
  const { stopFor } = useTrackTime()
  return React.useCallback(
    async (entry: CalendarEntry, status: EntryStatus): Promise<void> => {
      if (status !== 'open') await stopFor(entry.id)
      const verb =
        status === 'done' ? 'DONE' : status === 'open' ? 'REOPENED' : entry.repeat ? 'SKIPPED' : 'SCRUBBED'
      return save({
        text: `[${verb}] ${TYPE_CODE[entry.type]}: ${entry.text}${entry.time ? ` · ${entry.time}` : ''} · ${entry.date}`,
        event: 'calendar_status',
        metadata: {
          entryId: entry.id,
          status,
          text: entry.text,
          entryType: entry.type,
          date: entry.date,
          time: entry.time,
          ...(entry.repeat ? { repeat: entry.repeat } : {}),
        },
      })
    },
    [save, stopFor]
  )
}

/** End a series from this day on. Earlier days, and days already done, stay. Rejects on failure. */
export function useEndSeries() {
  const save = useSaveCalendarLog()
  const { stopFor } = useTrackTime()
  return React.useCallback(
    async (entry: CalendarEntry): Promise<void> => {
      if (!entry.seriesId) return
      await stopFor(entry.seriesId)
      // The day this occurrence belongs to, even if it was moved to another date.
      const endFrom = entry.id.split('#')[1]
      await save({
        text: `[SERIES ENDED] ${TYPE_CODE[entry.type]}: ${entry.text} · from ${endFrom}`,
        event: 'calendar_status',
        metadata: {
          entryId: entry.seriesId,
          status: 'cancelled',
          endFrom,
          text: entry.text,
          entryType: entry.type,
          date: endFrom,
          time: entry.time,
          repeat: entry.repeat,
        },
      })
    },
    [save, stopFor]
  )
}

export type EntryPatch = { text: string; date: string; time: string | null; lead?: number }

/** Change the text, time and/or early alert of a series from this day on. Rejects on failure. */
export function useEditSeries() {
  const save = useSaveCalendarLog()
  return React.useCallback(
    async (entry: CalendarEntry, patch: EntryPatch): Promise<void> => {
      if (!entry.seriesId) return
      const set: { text?: string; time?: string | null; lead?: number } = {}
      if (patch.text !== entry.text) set.text = patch.text
      if (patch.time !== entry.time) set.time = patch.time
      if (patch.time && patch.lead !== undefined && patch.lead !== entry.lead) set.lead = patch.lead
      if (!Object.keys(set).length) return
      const editFrom = entry.id.split('#')[1]
      const label = (time: string | null) => time || 'all day'
      const move = 'time' in set ? ` · ${label(entry.time)} → ${label(patch.time)}` : ''
      const alert = set.lead === undefined ? '' : ` · alert ${leadLabel(set.lead)}`
      await save({
        text: `[SERIES AMENDED] ${TYPE_CODE[entry.type]}: ${patch.text}${move}${alert} · from ${editFrom} · DTG ${formatDTG(new Date())}`,
        event: 'calendar_edit',
        metadata: {
          entryId: entry.seriesId,
          reason: 'edit',
          editFrom,
          set,
          entryType: entry.type,
          repeat: entry.repeat,
          text: patch.text,
          date: editFrom,
          time: patch.time,
          lead: set.lead,
          from: { date: editFrom, time: entry.time, lead: entry.lead, text: entry.text },
        },
      })
    },
    [save]
  )
}

/**
 * Shared edit mutation — logs a calendar_edit row (event-sourced; original entry untouched).
 * Rejects on failure so the caller can keep the form open.
 */
export function useEditEntry() {
  const save = useSaveCalendarLog()
  return React.useCallback(
    async (entry: CalendarEntry, patch: EntryPatch, reason: EditReason = 'edit'): Promise<void> => {
      const at = patch.time ? parseLocal(patch.date, patch.time) : null
      if (patch.time && !at) throw new Error('Invalid date')
      await save({
        text: editLogText(entry, patch, reason, new Date()),
        event: 'calendar_edit',
        metadata: {
          entryId: entry.id,
          reason,
          entryType: entry.type,
          text: patch.text,
          date: patch.date,
          time: patch.time,
          at: at ? at.toISOString() : null,
          tzOffset: at ? at.getTimezoneOffset() : null,
          lead: patch.time ? patch.lead : undefined,
          from: { date: entry.date, time: entry.time, lead: entry.lead, text: entry.text },
        },
      })
    },
    [save]
  )
}

function beep(stage: AlertStage) {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const pulses = stage === 't0' ? 3 : stage === 'day' ? 1 : 2
    for (let i = 0; i < pulses; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 880
      gain.gain.value = 0.04
      osc.connect(gain)
      gain.connect(ctx.destination)
      const t = ctx.currentTime + i * 0.18
      osc.start(t)
      osc.stop(t + 0.09)
    }
    setTimeout(() => ctx.close?.(), 1200)
  } catch {}
}

function raiseSystemNotification(d: Dispatch) {
  const time = d.entry.time && !d.run ? ` · ${d.entry.time}` : ''
  raiseNotification(
    d.key,
    `LOT // ${STAGE_PRIORITY[d.stage]} // ${stageLabel(d.stage, d.entry.lead)}`,
    `${TYPE_CODE[d.entry.type]}: ${d.entry.text}${time}`,
    STICKY.includes(d.stage)
  )
}

/** Names the newest unacknowledged alert in the browser tab: "FLASH · Call Dmitri". */
function useAlertTitle(waiting: Dispatch[]) {
  const top = waiting[waiting.length - 1]
  const count = waiting.length > 1 ? `(${waiting.length}) ` : ''
  const title = top ? `${count}${STAGE_PRIORITY[top.stage]} · ${top.entry.text}` : null
  const shown = React.useRef<{ title: string; page: string } | null>(null)
  // Runs on every tick: a page that sets its own title while an alert is open gets it back afterwards.
  React.useEffect(() => {
    const page = document.title === shown.current?.title ? shown.current.page : document.title
    shown.current = title ? { title, page } : null
    if (document.title !== (title ?? page)) document.title = title ?? page
  })
}

export function CalendarAlerts() {
  const { data: calendarLogs } = useCalendar()
  const saveLog = useSaveCalendarLog()
  const soundOn = useStore(isSoundOn)
  const systemAlerts = useStore($calendarSystemAlerts)
  const setStatus = useSetEntryStatus()
  const editEntry = useEditEntry()
  const track = useTrackTime()

  const [dispatches, setDispatches] = React.useState<Dispatch[]>([])
  const [now, setNow] = React.useState(() => Date.now())
  /** When this tab last came into view; null while it is hidden. */
  const seenSinceRef = React.useRef<number | null>(document.hidden ? null : Date.now())
  const firedRef = React.useRef<Set<string>>(new Set(readLocalFired()))

  // `today` keeps repeating entries expanding in a tab that stays open for weeks,
  // and moves them to the new local time after a time zone change (v11).
  const today = localDayKey(new Date(now))
  const entries = React.useMemo(() => buildEntries(calendarLogs || []), [calendarLogs, today])
  const activeRun = React.useMemo(() => getActiveRun(buildRuns(calendarLogs || [])), [calendarLogs])
  const ownIds = React.useMemo(
    () => new Set((calendarLogs || []).filter((l) => l.event === 'calendar_entry').map((l) => l.id)),
    [calendarLogs]
  )

  const optsRef = React.useRef({ soundOn, systemAlerts })
  optsRef.current = { soundOn, systemAlerts }
  // Latest data for the (possibly async, lock-guarded) fire step.
  const dataRef = React.useRef({ entries, calendarLogs, activeRun, ownIds })
  dataRef.current = { entries, calendarLogs, activeRun, ownIds }

  // Send unconfirmed alert rows. Each is retried at most once a minute until accepted.
  const attemptsRef = React.useRef(new Map<string, number>())
  const flushOutbox = React.useCallback(() => {
    const now = Date.now()
    // Only rows for entries this account owns — the browser may be shared.
    const own = dataRef.current.ownIds
    for (const { key, payload } of readOutbox(now)) {
      if (!own.has(seriesIdOf(payload.metadata.entryId))) continue
      if (now - (attemptsRef.current.get(key) ?? 0) < OUTBOX_RETRY_MS) continue
      attemptsRef.current.set(key, now)
      saveLog(payload).then(
        () => clearAlertLog(key),
        () => {} // stays queued
      )
    }
  }, [saveLog])

  const fire = React.useCallback(() => {
    const { entries, calendarLogs, activeRun } = dataRef.current
    const nowDate = new Date()
    const serverFired = firedFromLogs(calendarLogs || [], nowDate.getTime())
    setNow(nowDate.getTime())
    const live = liveAlerts(entries, activeRun)
    setDispatches((prev) => reconcile(prev, live))
    // Ledger is re-read inside the lock, so another tab's fire is always visible here.
    const fired = new Set<string>([...serverFired, ...firedRef.current, ...readLocalFired()])
    const due: { entry: CalendarEntry; stage: AlertStage; run?: Run }[] = getDueAlerts(entries, nowDate, fired)
    if (isLongRun(activeRun, nowDate.getTime()) && !fired.has(alertKey(activeRun.entryId, 'clock', activeRun.id))) {
      const entry = entries.find((e) => e.id === activeRun.entryId)
      if (entry) due.push({ entry, stage: 'clock', run: activeRun })
    }
    // Handled in another tab or on another device: take the OS notification down as well.
    // The open alerts are read when it runs, so one raised just below is never closed by this.
    closeNotifications((key) => {
      const hit = live.get(key)
      return !!hit && (!STICKY.includes(hit.stage) || readOpenAlerts().some((r) => r.key === key))
    })
    if (!due.length) return

    const fresh: Dispatch[] = []
    for (const { entry, stage, run } of due) {
      const rev = run ? run.id : entry.rev
      const key = alertKey(entry.id, stage, rev)
      firedRef.current.add(key)
      writeLocalFired(key)
      const d: Dispatch = { key, entry, stage, run, firedAt: nowDate.getTime() }
      fresh.push(d)
      if (STICKY.includes(stage)) holdOpenAlert({ key, firedAt: d.firedAt })

      queueAlertLog({
        key,
        queuedAt: nowDate.getTime(),
        payload: {
          text: run ? clockLogText(run, nowDate) : alertLogText(entry, stage, nowDate),
          event: 'calendar_alert',
          metadata: {
            entryId: entry.id,
            stage,
            rev: rev || undefined,
            priority: STAGE_PRIORITY[stage],
            text: entry.text,
            entryType: entry.type,
            date: entry.date,
            time: entry.time,
            ...(stage === 't15' ? { lead: entry.lead } : {}),
            dtg: formatDTG(nowDate),
          },
        },
      })

      if (optsRef.current.systemAlerts) raiseSystemNotification(d)
    }

    if (optsRef.current.soundOn) {
      const top: AlertStage = fresh.some((d) => d.stage === 't0')
        ? 't0'
        : fresh.some((d) => d.stage !== 'day')
          ? 't15'
          : 'day'
      beep(top)
    }

    setDispatches((prev) => {
      const ids = new Set(prev.map((p) => p.key))
      return [...prev, ...fresh.filter((f) => !ids.has(f.key))]
    })
  }, [])

  const check = React.useCallback(() => {
    if (!calendarLogs) return // wait for first load — never fire against an empty ledger
    withFireLock(() => {
      fire()
      flushOutbox()
    })
  }, [calendarLogs, fire, flushOutbox])

  React.useEffect(() => {
    check()
    const id = setInterval(check, TICK_MS)
    const onVis = () => {
      seenSinceRef.current = document.hidden ? null : Date.now()
      if (!document.hidden) check()
    }
    const onOnline = () => {
      attemptsRef.current.clear()
      check()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('online', onOnline)
    return () => {
      clearInterval(id)
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [check])

  // Fire on time: wake up when the next alert opens. The poll above stays as the safety net.
  const next = nextAlertAt(entries, now)
  React.useEffect(() => (next === null ? undefined : wakeAt(next, check)), [next, check])

  // Auto-retire ROUTINE/PRIORITY dispatches; FLASH waits for ACK.
  React.useEffect(() => {
    setDispatches((prev) => {
      const next = prev.filter(
        (d) =>
          STICKY.includes(d.stage) ||
          d.unsaved ||
          !alertExpired(d.entry, d.stage, d.firedAt, seenSinceRef.current, now)
      )
      return next.length === prev.length ? prev : next
    })
  }, [now])

  // Live clock for T-minus readouts while a dispatch is visible.
  React.useEffect(() => {
    if (!dispatches.length) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [dispatches.length])

  // ACK in one tab closes the alert in the others.
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== OPEN_ALERTS_KEY) return
      const held = new Set(readOpenAlerts().map((r) => r.key))
      setDispatches((prev) => prev.filter((d) => !STICKY.includes(d.stage) || held.has(d.key)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useAlertTitle(dispatches.filter((d) => STICKY.includes(d.stage)))

  const ack = (key: string) => {
    releaseOpenAlert(key)
    closeNotifications((k) => k !== key)
    setDispatches((prev) => prev.filter((d) => d.key !== key))
  }

  /** Bring a dispatch back when its action did not save, so it can be retried. */
  const restore = (d: Dispatch) => {
    if (STICKY.includes(d.stage)) holdOpenAlert({ key: d.key, firedAt: d.firedAt })
    setDispatches((prev) => [...prev.filter((p) => p.key !== d.key), { ...d, unsaved: true }])
  }

  const done = (d: Dispatch) => {
    ack(d.key)
    setStatus(d.entry, 'done').catch(() => restore(d))
  }

  const startClock = (d: Dispatch) => {
    ack(d.key)
    track.start(d.entry).catch(() => restore(d))
  }

  const stopClock = (d: Dispatch, discard: boolean) => {
    ack(d.key)
    track.stop(discard, d.run?.id).catch(() => restore(d))
  }

  const snooze = (d: Dispatch) => {
    const target = snoozeTarget(d.entry, new Date())
    ack(d.key)
    editEntry(
      d.entry,
      { text: d.entry.text, date: toDateKey(target), time: toTimeKey(target) },
      'snooze'
    ).catch(() => restore(d))
  }

  const ackAll = () => dispatches.forEach((d) => ack(d.key))

  if (!dispatches.length) return null
  const visible = visibleOf(dispatches)
  const hidden = dispatches.length - visible.length

  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-8 w-[min(92vw,30rem)] pointer-events-none"
      role="alert"
      aria-live="assertive"
    >
      {/* Above the cards: below them it would leave a small phone's screen. */}
      {hidden > 0 && (
        <div className="pointer-events-auto flex justify-between gap-16 bg-[var(--base-color)] text-acc border border-acc/30 px-16 py-8 uppercase tracking-widest tabular-nums">
          <span className="opacity-60">+{hidden} waiting</span>
          <button className="text-acc/40 hover:text-acc transition-opacity" onClick={ackAll}>
            ACK ALL
          </button>
        </div>
      )}
      {visible.map((d) => {
        const isFlash = d.stage === 't0'
        const isSticky = STICKY.includes(d.stage)
        return (
          <div
            key={d.key}
            className={cn(
              'lot-cal-in pointer-events-auto bg-[var(--base-color)] text-acc border p-16 grid-fill-light',
              isSticky ? 'border-acc' : 'border-acc/30'
            )}
          >
            <div className="flex justify-between gap-16 uppercase tracking-widest">
              <span className={cn(isFlash && 'lot-cal-blink')}>
                CAL // {STAGE_PRIORITY[d.stage]}
              </span>
              <span className="opacity-40 tabular-nums">{formatDTG(new Date(d.firedAt))}</span>
            </div>
            <div className="flex justify-between gap-16 mt-8 opacity-60 uppercase tracking-widest tabular-nums">
              <span>
                {stageLabel(d.stage, d.entry.lead)} · {TYPE_CODE[d.entry.type]}
              </span>
              {d.run ? (
                <span>{formatElapsed(now - d.run.startedAt)}</span>
              ) : (
                d.entry.at !== null && <span>{formatTMinus(d.entry.at, now)}</span>
              )}
            </div>
            <div className="flex justify-between gap-16 mt-8">
              <span className="break-words min-w-0">{d.entry.text}</span>
              {d.entry.time && !d.run && <span className="tabular-nums">{d.entry.time}</span>}
            </div>
            <div className="flex flex-wrap gap-x-16 gap-y-8 mt-16">
              <button className="text-acc hover:opacity-60 transition-opacity" onClick={() => ack(d.key)}>
                {d.run ? 'KEEP RUNNING' : 'ACK'}
              </button>
              {d.run &&
                [false, true].map((discard) => (
                  <button
                    key={String(discard)}
                    className="text-acc/40 hover:text-acc transition-opacity"
                    onClick={() => stopClock(d, discard)}
                    title={discard ? 'Stop without counting the time' : 'Stop and log the time'}
                  >
                    {discard ? 'DISCARD' : 'STOP'}
                  </button>
                ))}
              {d.entry.type !== 'note' && d.stage !== 'missed' && !d.run && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => startClock(d)}
                  title="Acknowledge and start tracking time"
                >
                  START
                </button>
              )}
              {d.entry.type !== 'note' && !d.run && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => done(d)}
                >
                  DONE
                </button>
              )}
              {d.entry.at !== null && !d.run && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => snooze(d)}
                  title="Re-arm T-0 in 10 minutes"
                >
                  {d.stage === 'missed' ? 'RE-ARM +10' : 'SNOOZE +10'}
                </button>
              )}
              {d.unsaved && <span className="text-acc/60 ml-auto">Not saved — retry</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
