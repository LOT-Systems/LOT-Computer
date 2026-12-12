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
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import { isSoundOn } from '#client/stores/state'
import {
  $calendarSystemAlerts,
  notificationsSupported,
  readLocalFired,
  withFireLock,
  writeLocalFired,
} from '#client/stores/calendar'
import {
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
  editLogText,
  firedFromLogs,
  formatDTG,
  formatTMinus,
  getDueAlerts,
  parseLocal,
  snoozeTarget,
  toDateKey,
  toTimeKey,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const ROUTINE_AUTOHIDE_MS = 30_000
const PRIORITY_AUTOHIDE_MS = 120_000
/** Stages that stay on screen until ACK. */
const STICKY: AlertStage[] = ['t0', 'missed']

type Dispatch = {
  key: string
  entry: CalendarEntry
  stage: AlertStage
  firedAt: number
}

/** Shared status mutation (Done / Cancel / Reopen) — logs a calendar_status row. */
export function useSetEntryStatus() {
  const queryClient = useQueryClient()
  const { mutate: createLog } = useCreateLog()
  return React.useCallback(
    (entry: CalendarEntry, status: EntryStatus) => {
      const verb = status === 'done' ? 'DONE' : status === 'cancelled' ? 'SCRUBBED' : 'REOPENED'
      createLog(
        {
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
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries(['/api/calendar'])
            queryClient.invalidateQueries(['/api/logs'])
          },
        }
      )
    },
    [createLog, queryClient]
  )
}

export type EntryPatch = { text: string; date: string; time: string | null }

/**
 * Shared edit mutation — logs a calendar_edit row (event-sourced; original entry untouched).
 * Returns a promise so the caller can keep the form open on failure.
 */
export function useEditEntry() {
  const queryClient = useQueryClient()
  const { mutate: createLog } = useCreateLog()
  return React.useCallback(
    (entry: CalendarEntry, patch: EntryPatch, reason: EditReason = 'edit') =>
      new Promise<void>((resolve, reject) => {
        const at = patch.time ? parseLocal(patch.date, patch.time) : null
        if (patch.time && !at) return reject(new Error('Invalid date'))
        createLog(
          {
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
          },
          {
            onSuccess: () => {
              queryClient.invalidateQueries(['/api/calendar'])
              queryClient.invalidateQueries(['/api/logs'])
              resolve()
            },
            onError: (err: any) => reject(err),
          }
        )
      }),
    [createLog, queryClient]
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
  const queryClient = useQueryClient()
  const { data: calendarLogs } = useCalendar()
  const { mutate: createLog } = useCreateLog()
  const soundOn = useStore(isSoundOn)
  const systemAlerts = useStore($calendarSystemAlerts)
  const setStatus = useSetEntryStatus()
  const editEntry = useEditEntry()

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

  const fire = React.useCallback(() => {
    const { entries, serverFired } = dataRef.current
    const nowDate = new Date()
    setNow(nowDate.getTime())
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

      createLog(
        {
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
        {
          onSuccess: () => {
            queryClient.invalidateQueries(['/api/calendar'])
            queryClient.invalidateQueries(['/api/logs'])
          },
        }
      )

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
      return [...prev, ...fresh.filter((f) => !ids.has(f.key))].slice(-4)
    })
  }, [createLog, queryClient])

  const check = React.useCallback(() => {
    if (!calendarLogs) return // wait for first load — never fire against an empty ledger
    withFireLock(fire)
  }, [calendarLogs, fire])

  React.useEffect(() => {
    check()
    const id = setInterval(check, TICK_MS)
    const onVis = () => {
      if (!document.hidden) check()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [check])

  // Auto-retire ROUTINE/PRIORITY dispatches; FLASH waits for ACK.
  React.useEffect(() => {
    setDispatches((prev) => {
      const next = prev.filter((d) => {
        if (STICKY.includes(d.stage)) return true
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

  const ack = (key: string) => setDispatches((prev) => prev.filter((d) => d.key !== key))

  const snooze = (d: Dispatch) => {
    const target = snoozeTarget(d.entry, new Date())
    ack(d.key)
    editEntry(
      d.entry,
      { text: d.entry.text, date: toDateKey(target), time: toTimeKey(target) },
      'snooze'
    ).catch(() => {
      // Keep the operator informed — restore the dispatch so it can be retried.
      setDispatches((prev) => (prev.some((p) => p.key === d.key) ? prev : [...prev, d]))
    })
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
              'pointer-events-auto bg-[var(--base-color)] text-acc border px-16 py-12 grid-fill-light',
              isSticky ? 'border-acc' : 'border-acc/30'
            )}
            style={{ animation: 'lotCalIn 0.25s ease-out' }}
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
            <div className="flex gap-16 mt-16">
              <button className="text-acc hover:opacity-60 transition-opacity" onClick={() => ack(d.key)}>
                ACK
              </button>
              {d.entry.type !== 'note' && (
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => {
                    setStatus(d.entry, 'done')
                    ack(d.key)
                  }}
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
            </div>
          </div>
        )
      })}
    </div>
  )
}

if (typeof document !== 'undefined' && !document.getElementById('lot-cal-alert-style')) {
  const style = document.createElement('style')
  style.id = 'lot-cal-alert-style'
  style.textContent = `
    @keyframes lotCalIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    @keyframes lotCalBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.25; } }
    .lot-cal-blink { animation: lotCalBlink 1s steps(1) infinite; }
    @media (prefers-reduced-motion: reduce) { .lot-cal-blink { animation: none; } }
  `
  document.head.appendChild(style)
}
