/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert engine — mounted once at the app root so scheduled entries
 * alert on every tab, not only while the System page is open.
 *
 *  - precise timer to the next slot (capped at 60s) + visibility re-check
 *  - each alert fires exactly once: Log (cross-device) + local ledger (same device)
 *  - every fired alert is written to the Log as a `calendar_alert` event
 *  - stacked on-screen dispatches, ACK / DONE; system notification when hidden
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient, QueryClient } from 'react-query'
import { useCreateLog, useLogs } from '#client/queries'
import * as stores from '#client/stores'
import type { Log } from '#shared/types'
import {
  CalendarEntry,
  DueAlert,
  EntryStatus,
  alertLogText,
  computeDueAlerts,
  entryRef,
  entryTimestamp,
  firedKeysFromLogs,
  formatCountdown,
  formatDTG,
  formatMilTime,
  nextAlertAt,
  parseEntries,
  precedence,
  restoreAlerts,
  supersededKeys,
} from '#client/utils/calendar'

// ─── Local fired-ledger ──────────────────────────────────────────────────────

const LEDGER_KEY = 'lot_calendar_fired_v1'
const LEDGER_MAX = 500
const memoryLedger = new Set<string>()

function readLedger(): Set<string> {
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    if (raw) {
      const arr = JSON.parse(raw)
      if (Array.isArray(arr)) arr.forEach(k => typeof k === 'string' && memoryLedger.add(k))
    }
  } catch (_) {}
  return memoryLedger
}

function writeLedger(keys: string[]) {
  keys.forEach(k => memoryLedger.add(k))
  try {
    const arr = Array.from(memoryLedger).slice(-LEDGER_MAX)
    localStorage.setItem(LEDGER_KEY, JSON.stringify(arr))
  } catch (_) {}
}

// Un-ACKed alerts — persisted so a reload doesn't silently swallow a dispatch.
const PENDING_KEY = 'lot_calendar_pending_v1'

function readPending(): string[] {
  try {
    const arr = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]')
    return Array.isArray(arr) ? arr.filter(k => typeof k === 'string') : []
  } catch (_) {
    return []
  }
}

function writePending(keys: string[]) {
  try {
    if (keys.length) localStorage.setItem(PENDING_KEY, JSON.stringify(keys.slice(-50)))
    else localStorage.removeItem(PENDING_KEY)
  } catch (_) {}
}

// ─── Shared helpers (also used by CalendarWidget) ────────────────────────────

/** Prepend a freshly created log to the cached /api/logs list (no full refetch). */
export function appendLogToCache(queryClient: QueryClient, log: Log | undefined) {
  if (!log || !log.id) return
  queryClient.setQueryData<Log[]>(['/api/logs'], old => {
    const list = old || []
    if (list.some(l => l.id === log.id)) return list
    return [log, ...list]
  })
}

/** Entries + fired-keys derived from the shared logs cache. */
export function useCalendarEntries(): { entries: CalendarEntry[]; logs: Log[] } {
  const { data: logs = [] } = useLogs()
  const entries = React.useMemo(() => parseEntries(logs as any), [logs])
  return { entries, logs }
}

/** Write a status change for an entry (done / cancelled / reopened). */
export function useSetEntryStatus() {
  const queryClient = useQueryClient()
  const { mutate: createLog } = useCreateLog()
  return React.useCallback(
    (entry: CalendarEntry, status: EntryStatus) => {
      const verb = status === 'done' ? 'COMPLETE' : status === 'cancelled' ? 'SCRUBBED' : 'REOPENED'
      createLog(
        {
          text: `[${verb}] ${entryRef(entry.id)} ${entry.type.toUpperCase()} · ${entry.text}`,
          event: 'calendar_status',
          metadata: { entryId: entry.id, status, date: entry.date, time: entry.time, entryType: entry.type, text: entry.text },
        },
        { onSuccess: log => appendLogToCache(queryClient, log) }
      )
    },
    [createLog, queryClient]
  )
}

// ─── Audio cue ───────────────────────────────────────────────────────────────

let audioCtx: AudioContext | null = null

/** Two short square-wave pips (three for FLASH). Silent unless sound is on. */
function playAlertTone(flash: boolean) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    if (!audioCtx || audioCtx.state === 'closed') audioCtx = new Ctx()
    const ctx = audioCtx
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const pips = flash ? 3 : 2
    for (let i = 0; i < pips; i++) {
      const t = ctx.currentTime + i * 0.16
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(i === pips - 1 ? 1320 : 880, t)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.12)
    }
  } catch (_) {}
}

function systemNotify(alert: DueAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    if (!document.hidden) return
    const e = alert.entry
    new Notification(`${precedence(alert)} · ${e.type.toUpperCase()}`, {
      body: `${e.text}\n${alert.stage} · ${formatDTG(alert.at)}`,
      tag: alert.key,
      silent: false,
    })
  } catch (_) {}
}

/** Ask once, from a user gesture (adding a timed entry). Never nags. */
export function requestAlertPermission() {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission === 'default') Notification.requestPermission().catch(() => {})
  } catch (_) {}
}

// ─── Engine ──────────────────────────────────────────────────────────────────

const MAX_TICK_MS = 60_000
const MAX_VISIBLE = 3

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const { entries, logs } = useCalendarEntries()
  const { mutate: createLog } = useCreateLog()
  const setStatus = useSetEntryStatus()
  const isSoundOn = useStore(stores.isSoundOn)

  const [active, setActive] = React.useState<DueAlert[]>([])
  const restoredRef = React.useRef(false)

  // Restore un-ACKed alerts once entries are available.
  React.useEffect(() => {
    if (restoredRef.current || !entries.length) return
    restoredRef.current = true
    const restored = restoreAlerts(readPending(), entries, Date.now())
    if (restored.length) {
      setActive(prev => {
        const keys = new Set(prev.map(a => a.key))
        return [...restored.filter(a => !keys.has(a.key)), ...prev]
      })
    }
  }, [entries])

  // Mirror on-screen alerts to storage (after the restore pass has run).
  React.useEffect(() => {
    if (restoredRef.current) writePending(active.map(a => a.key))
  }, [active])

  // Latest values for the timer callback without re-arming on every render.
  const stateRef = React.useRef({ entries, logs, isSoundOn })
  stateRef.current = { entries, logs, isSoundOn }

  const check = React.useCallback(() => {
    const { entries, logs, isSoundOn } = stateRef.current
    if (!entries.length) return
    const now = Date.now()
    const fired = new Set<string>([...firedKeysFromLogs(logs as any), ...readLedger()])
    const due = computeDueAlerts(entries, fired, now)
    if (!due.length) return

    // Claim keys BEFORE any async work so a re-entrant tick can't double-fire.
    writeLedger(due.flatMap(a => [a.key, ...supersededKeys(a)]))

    for (const alert of due) {
      createLog(
        {
          text: alertLogText(alert),
          event: 'calendar_alert',
          metadata: {
            entryId: alert.entry.id,
            stage: alert.stage,
            precedence: precedence(alert),
            late: alert.late,
            date: alert.entry.date,
            time: alert.entry.time,
            text: alert.entry.text,
            entryType: alert.entry.type,
            ref: entryRef(alert.entry.id),
            scheduledAt: new Date(alert.at).toISOString(),
            firedAt: new Date(now).toISOString(),
          },
        },
        { onSuccess: log => appendLogToCache(queryClient, log) }
      )
      systemNotify(alert)
    }

    if (isSoundOn) playAlertTone(due.some(a => precedence(a) === 'FLASH'))
    setActive(prev => {
      const keys = new Set(prev.map(a => a.key))
      return [...prev, ...due.filter(a => !keys.has(a.key))]
    })
  }, [createLog, queryClient])

  // Precise scheduler: wake at the next slot (or within 60s), re-arm after each run.
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let cancelled = false

    const arm = () => {
      if (cancelled) return
      check()
      const { entries, logs } = stateRef.current
      const fired = new Set<string>([...firedKeysFromLogs(logs as any), ...readLedger()])
      const next = nextAlertAt(entries, fired, Date.now())
      const wait = next === null ? MAX_TICK_MS : Math.min(MAX_TICK_MS, Math.max(250, next - Date.now() + 50))
      timer = setTimeout(arm, wait)
    }

    const onWake = () => {
      if (document.visibilityState !== 'visible') return
      if (timer) clearTimeout(timer)
      arm()
    }

    arm()
    document.addEventListener('visibilitychange', onWake)
    window.addEventListener('focus', onWake)
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onWake)
      window.removeEventListener('focus', onWake)
    }
  }, [check, entries])

  // Drop on-screen alerts whose entry was completed / scrubbed elsewhere.
  React.useEffect(() => {
    if (!active.length) return
    const openIds = new Set(entries.filter(e => e.status === 'open').map(e => e.id))
    const kept = active.filter(a => openIds.has(a.entry.id))
    if (kept.length !== active.length) setActive(kept)
  }, [entries, active])

  const dismiss = (key: string) => setActive(prev => prev.filter(a => a.key !== key))

  if (!active.length) return null

  const visible = active.slice(-MAX_VISIBLE)
  const hidden = active.length - visible.length

  return (
    <div
      className="fixed bottom-16 right-16 left-16 tablet:left-auto z-50 flex flex-col gap-8 tablet:w-[360px] pointer-events-none"
      role="alert"
      aria-live="assertive"
    >
      {hidden > 0 && (
        <div className="text-right opacity-40 tabular-nums pointer-events-auto">+{hidden} QUEUED</div>
      )}
      {visible.map(alert => (
        <AlertCard
          key={alert.key}
          alert={alert}
          onAck={() => dismiss(alert.key)}
          onDone={() => {
            setStatus(alert.entry, 'done')
            dismiss(alert.key)
          }}
        />
      ))}
    </div>
  )
}

function AlertCard({ alert, onAck, onDone }: { alert: DueAlert; onAck: () => void; onDone: () => void }) {
  const e = alert.entry
  const prec = precedence(alert)
  const isFlash = prec === 'FLASH' || prec === 'IMMEDIATE'
  const target = entryTimestamp(e.date, e.time)
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!e.time) return
    const id = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(id)
  }, [e.time])

  return (
    <div
      className="pointer-events-auto border border-acc/40 bg-bac text-acc px-16 py-8 cal-alert-in">
      <div className="flex justify-between items-baseline gap-8 tracking-widest">
        <span className={isFlash ? 'cal-alert-blink' : 'opacity-60'}>■ {prec}</span>
        <span className="opacity-40 tabular-nums">{entryRef(e.id)}</span>
      </div>
      <div className="mt-8 break-words">
        <span className="opacity-40 uppercase mr-8">{e.type}</span>
        {e.text}
      </div>
      <div className="mt-4 opacity-40 tabular-nums">
        {e.time ? formatCountdown(target, now) : alert.stage}
        {alert.late ? ' · LATE' : ''}
        {' · '}
        {e.time ? `${formatMilTime(e.time)} · ` : ''}
        {formatDTG(target)}
      </div>
      <div className="mt-8 flex gap-16">
        <button className="opacity-60 hover:opacity-100 transition-opacity" onClick={onAck}>
          ACK
        </button>
        {e.type !== 'note' && (
          <button className="opacity-60 hover:opacity-100 transition-opacity" onClick={onDone}>
            DONE
          </button>
        )}
      </div>
    </div>
  )
}

// Keyframes injected once (same pattern as EvolutionMilestoneToast).
if (typeof document !== 'undefined' && !document.getElementById('cal-alert-style')) {
  const style = document.createElement('style')
  style.id = 'cal-alert-style'
  style.textContent = `
    @keyframes calAlertIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes calAlertBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.25; } }
    .cal-alert-in { animation: calAlertIn 0.25s ease-out; }
    .cal-alert-blink { animation: calAlertBlink 1s steps(1) 6; }
    @media (prefers-reduced-motion: reduce) { .cal-alert-in, .cal-alert-blink { animation: none; } }
  `
  document.head.appendChild(style)
}
