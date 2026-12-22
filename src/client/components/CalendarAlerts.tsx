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
 * (System unmounts when inactive). Every 15s it computes due alerts from
 * /api/calendar, fires each exactly once (server log + local ledger dedup),
 * shows a terminal-style dispatch banner, writes a `calendar_alert` Log row,
 * and — if enabled — raises an OS notification.
 *
 * Stages: DAY-OF (ROUTINE, 08:00 for all-day) · T-15 (PRIORITY) · T-0 (FLASH).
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
  notificationsSupported,
  queueAlertLog,
  readLocalFired,
  readOpenAlerts,
  readOutbox,
  releaseOpenAlert,
  withFireLock,
  writeLocalFired,
} from '#client/stores/calendar'
import {
  ALERT_STAGES,
  AlertStage,
  CalendarEntry,
  EditReason,
  EntryStatus,
  STAGE_LABEL,
  STAGE_PRIORITY,
  TYPE_CODE,
  alertKey,
  alertLogText,
  buildEntries,
  buildRuns,
  editLogText,
  firedFromLogs,
  formatDTG,
  formatElapsed,
  formatTMinus,
  getActiveRun,
  getDueAlerts,
  parseLocal,
  snoozeTarget,
  toDateKey,
  toTimeKey,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const ROUTINE_AUTOHIDE_MS = 30_000
const PRIORITY_AUTOHIDE_MS = 120_000
const OUTBOX_RETRY_MS = 60_000
const MAX_VISIBLE = 4
/** Stages that stay on screen until ACK. */
const STICKY: AlertStage[] = ['t0', 'missed']

/**
 * Reconcile what is on screen with the entries: drop alerts whose entry was closed
 * or rescheduled, and bring back unacknowledged ones lost to a reload.
 */
function reconcile(prev: Dispatch[], entries: CalendarEntry[]): Dispatch[] {
  const live = new Map<string, { entry: CalendarEntry; stage: AlertStage }>()
  for (const entry of entries) {
    if (entry.status !== 'open') continue
    for (const stage of ALERT_STAGES) live.set(alertKey(entry.id, stage, entry.rev), { entry, stage })
  }
  const next = prev.filter((d) => live.has(d.key))
  for (const { key, firedAt } of readOpenAlerts()) {
    if (next.length >= MAX_VISIBLE) break
    const hit = live.get(key)
    if (hit && !next.some((d) => d.key === key)) next.push({ key, firedAt, ...hit })
  }
  const same = next.length === prev.length && next.every((d, i) => d === prev[i])
  return same ? prev : next
}

type Dispatch = {
  key: string
  entry: CalendarEntry
  stage: AlertStage
  firedAt: number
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

    const stop = async (discard = false): Promise<void> => {
      const run = active()
      if (!run) return
      const now = new Date()
      const elapsed = Math.max(0, now.getTime() - run.startedAt)
      await save({
        text: `[${discard ? 'DISCARDED' : 'TRACKED'}] ${TYPE_CODE[run.type]}: ${run.text} · ${formatElapsed(elapsed)} · DTG ${formatDTG(now)}`,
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

    const stopFor = async (entryId: string) => {
      if (active()?.entryId === entryId) await stop()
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
      const verb = status === 'done' ? 'DONE' : status === 'cancelled' ? 'SCRUBBED' : 'REOPENED'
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
        },
      })
    },
    [save, stopFor]
  )
}

export type EntryPatch = { text: string; date: string; time: string | null }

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
          from: { date: entry.date, time: entry.time, text: entry.text },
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
    const pulses = stage === 't0' ? 3 : stage === 't15' || stage === 'missed' ? 2 : 1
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
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  try {
    const n = new Notification(
      `LOT // ${STAGE_PRIORITY[d.stage]} // ${STAGE_LABEL[d.stage]}`,
      {
        body: `${TYPE_CODE[d.entry.type]}: ${d.entry.text}${d.entry.time ? ` · ${d.entry.time}` : ''}`,
        tag: `lot-cal-${d.key}`,
        requireInteraction: d.stage === 't0',
      }
    )
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {}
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
  const firedRef = React.useRef<Set<string>>(new Set(readLocalFired()))

  const entries = React.useMemo(() => buildEntries(calendarLogs || []), [calendarLogs])
  const serverFired = React.useMemo(() => firedFromLogs(calendarLogs || []), [calendarLogs])

  const optsRef = React.useRef({ soundOn, systemAlerts })
  optsRef.current = { soundOn, systemAlerts }
  // Latest data for the (possibly async, lock-guarded) fire step.
  const dataRef = React.useRef({ entries, serverFired })
  dataRef.current = { entries, serverFired }

  // Send unconfirmed alert rows. Each is retried at most once a minute until accepted.
  const attemptsRef = React.useRef(new Map<string, number>())
  const flushOutbox = React.useCallback(() => {
    const now = Date.now()
    // Only rows for entries this account owns — the browser may be shared.
    const own = new Set(dataRef.current.entries.map((e) => e.id))
    for (const { key, payload } of readOutbox(now)) {
      if (!own.has(payload.metadata.entryId)) continue
      if (now - (attemptsRef.current.get(key) ?? 0) < OUTBOX_RETRY_MS) continue
      attemptsRef.current.set(key, now)
      saveLog(payload).then(
        () => clearAlertLog(key),
        () => {} // stays queued
      )
    }
  }, [saveLog])

  const fire = React.useCallback(() => {
    const { entries, serverFired } = dataRef.current
    const nowDate = new Date()
    setNow(nowDate.getTime())
    setDispatches((prev) => reconcile(prev, entries))
    // Ledger is re-read inside the lock, so another tab's fire is always visible here.
    const fired = new Set<string>([...serverFired, ...firedRef.current, ...readLocalFired()])
    const due = getDueAlerts(entries, nowDate, fired)
    if (!due.length) return

    const fresh: Dispatch[] = []
    for (const { entry, stage } of due) {
      const key = alertKey(entry.id, stage, entry.rev)
      firedRef.current.add(key)
      writeLocalFired(key)
      const d: Dispatch = { key, entry, stage, firedAt: nowDate.getTime() }
      fresh.push(d)
      if (STICKY.includes(stage)) holdOpenAlert({ key, firedAt: d.firedAt })

      queueAlertLog({
        key,
        queuedAt: nowDate.getTime(),
        payload: {
          text: alertLogText(entry, stage, nowDate),
          event: 'calendar_alert',
          metadata: {
            entryId: entry.id,
            stage,
            rev: entry.rev || undefined,
            priority: STAGE_PRIORITY[stage],
            text: entry.text,
            entryType: entry.type,
            date: entry.date,
            time: entry.time,
            dtg: formatDTG(nowDate),
          },
        },
      })

      if (optsRef.current.systemAlerts) raiseSystemNotification(d)
    }

    if (optsRef.current.soundOn) {
      const top: AlertStage = fresh.some((d) => d.stage === 't0')
        ? 't0'
        : fresh.some((d) => d.stage === 't15' || d.stage === 'missed')
          ? 't15'
          : 'day'
      beep(top)
    }

    setDispatches((prev) => {
      const ids = new Set(prev.map((p) => p.key))
      return [...prev, ...fresh.filter((f) => !ids.has(f.key))].slice(-MAX_VISIBLE)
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

  // Auto-retire ROUTINE/PRIORITY dispatches; FLASH waits for ACK.
  React.useEffect(() => {
    setDispatches((prev) => {
      const next = prev.filter((d) => {
        if (STICKY.includes(d.stage) || d.unsaved) return true
        const ttl = d.stage === 'day' ? ROUTINE_AUTOHIDE_MS : PRIORITY_AUTOHIDE_MS
        return now - d.firedAt < ttl
      })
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

  const ack = (key: string) => {
    releaseOpenAlert(key)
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

  const snooze = (d: Dispatch) => {
    const target = snoozeTarget(d.entry, new Date())
    ack(d.key)
    editEntry(
      d.entry,
      { text: d.entry.text, date: toDateKey(target), time: toTimeKey(target) },
      'snooze'
    ).catch(() => restore(d))
  }

  if (!dispatches.length) return null

  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-8 w-[min(92vw,30rem)] pointer-events-none"
      role="alert"
      aria-live="assertive"
    >
      {dispatches.map((d) => {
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
                {STAGE_LABEL[d.stage]} · {TYPE_CODE[d.entry.type]}
              </span>
              {d.entry.at !== null && <span>{formatTMinus(d.entry.at, now)}</span>}
            </div>
            <div className="flex justify-between gap-16 mt-8">
              <span className="break-words min-w-0">{d.entry.text}</span>
              {d.entry.time && <span className="tabular-nums">{d.entry.time}</span>}
            </div>
            <div className="flex flex-wrap gap-x-16 gap-y-8 mt-16">
              <button className="text-acc hover:opacity-60 transition-opacity" onClick={() => ack(d.key)}>
                ACK
              </button>
              {d.entry.type !== 'note' && d.stage !== 'missed' && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => startClock(d)}
                  title="Acknowledge and start tracking time"
                >
                  START
                </button>
              )}
              {d.entry.type !== 'note' && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => done(d)}
                >
                  DONE
                </button>
              )}
              {d.entry.at !== null && (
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
