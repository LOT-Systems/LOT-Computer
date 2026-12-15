/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar Alerts — global scheduler + military-grade notification stack.
 *
 * Mounted once at the app root so alerts fire on every tab. Each alert is
 * written to the Log as `calendar_alert` the moment it fires; that log is also
 * the dedupe ledger, so an alert fires once per entry/phase across reloads and
 * devices. A per-device localStorage ledger covers the gap before the log
 * round-trips.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCreateLog, useLogs } from '#client/queries'
import {
  buildEntries,
  dueAlerts,
  firedAlertKeys,
  formatTMinus,
  milTime,
  nextAlertBoundary,
  phaseLabel,
  priorityOf,
  type CalendarAlert,
} from '#client/utils/calendar'
import dayjs from '#client/utils/dayjs'

const LEDGER_KEY = 'lot_calendar_alerts_fired'
const LEDGER_MAX = 200
const MAX_VISIBLE = 3
const MAX_SLEEP_MS = 30_000

function readLedger(): string[] {
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function writeLedger(keys: string[]) {
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(keys.slice(-LEDGER_MAX)))
  } catch {}
}

function systemNotify(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return
    if (!document.hidden) return // in-app stack already visible
    const e = alert.entry
    new Notification(`${priorityOf(e.type)} · ${phaseLabel(alert.phase)} · ${milTime(e.time)}`, {
      body: `${e.type.toUpperCase()} — ${e.text}`,
      tag: alert.key,
      silent: false,
    })
  } catch {}
}

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const { data: logs } = useLogs()
  const { mutate: createLog } = useCreateLog()

  const [active, setActive] = React.useState<CalendarAlert[]>([])
  const [now, setNow] = React.useState(() => Date.now())
  const [scanTick, setScanTick] = React.useState(0)
  const firedRef = React.useRef<Set<string>>(new Set(readLedger()))

  const entries = React.useMemo(() => buildEntries(logs || []), [logs])
  const loggedKeys = React.useMemo(() => firedAlertKeys(logs || []), [logs])

  // Scheduler: sleep until the next alert boundary (capped), and rescan when
  // the tab wakes — timers are throttled in background tabs.
  React.useEffect(() => {
    const t = Date.now()
    const until = nextAlertBoundary(entries, t)
    const delay = Math.max(1_000, Math.min(MAX_SLEEP_MS, until === null ? MAX_SLEEP_MS : until + 250))
    const timer = window.setTimeout(() => setScanTick((n) => n + 1), delay)
    return () => window.clearTimeout(timer)
  }, [entries, scanTick])

  React.useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') setScanTick((n) => n + 1)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // Scan: fire anything due that hasn't fired here or in the Log.
  React.useEffect(() => {
    if (!logs) return
    const t = Date.now()
    setNow(t)
    const fired = new Set<string>([...firedRef.current, ...loggedKeys])
    const due = dueAlerts(entries, t, fired)
    if (!due.length) return

    for (const alert of due) {
      firedRef.current.add(alert.key)
      const e = alert.entry
      createLog(
        {
          text: `[ALERT] ${priorityOf(e.type)} · ${phaseLabel(alert.phase)} · ${e.type.toUpperCase()}: ${e.text} (${e.date}${e.time ? ' ' + milTime(e.time) : ''})`,
          event: 'calendar_alert',
          metadata: {
            entryId: e.id,
            phase: alert.phase,
            date: e.date,
            time: e.time,
            text: e.text,
            entryType: e.type,
            priority: priorityOf(e.type),
            firedAt: new Date(t).toISOString(),
          },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
      systemNotify(alert)
    }
    writeLedger([...firedRef.current])
    setActive((prev) => {
      const ids = new Set(due.map((a) => a.entry.id))
      // A newer phase for the same entry replaces the older card.
      return [...prev.filter((a) => !ids.has(a.entry.id)), ...due]
    })
  }, [logs, entries, loggedKeys, scanTick, createLog, queryClient])

  // Drop cards whose entry got resolved elsewhere (widget, another device).
  React.useEffect(() => {
    setActive((prev) => {
      const next = prev.filter((a) => entries.find((e) => e.id === a.entry.id)?.status === 'open')
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  // Live countdown only while a card is on screen.
  React.useEffect(() => {
    if (!active.length) return
    const i = window.setInterval(() => setNow(Date.now()), 1_000)
    return () => window.clearInterval(i)
  }, [active.length])

  const dismiss = React.useCallback((key: string) => {
    setActive((prev) => prev.filter((a) => a.key !== key))
  }, [])

  const markDone = React.useCallback(
    (alert: CalendarAlert) => {
      const e = alert.entry
      createLog(
        {
          text: `[SCHEDULE] DONE · ${e.type}: ${e.text} (${e.date}${e.time ? ' ' + milTime(e.time) : ''})`,
          event: 'calendar_status',
          metadata: { entryId: e.id, status: 'done', date: e.date, time: e.time, text: e.text, entryType: e.type },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
      dismiss(alert.key)
    },
    [createLog, queryClient, dismiss]
  )

  if (!active.length) return null

  const visible = active.slice(-MAX_VISIBLE)
  const hidden = active.length - visible.length

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-16 right-16 left-16 sm:left-auto z-50 flex flex-col gap-8 sm:w-[22rem] pointer-events-none"
    >
      {hidden > 0 && (
        <div className="text-acc/40 text-right tabular-nums pointer-events-auto">+{hidden} QUEUED</div>
      )}
      {visible.map((alert) => (
        <AlertCard
          key={alert.key}
          alert={alert}
          now={now}
          onAck={() => dismiss(alert.key)}
          onDone={() => markDone(alert)}
        />
      ))}
    </div>
  )
}

const AlertCard: React.FC<{
  alert: CalendarAlert
  now: number
  onAck: () => void
  onDone: () => void
}> = ({ alert, now, onAck, onDone }) => {
  const e = alert.entry
  const priority = priorityOf(e.type)
  const live = alert.phase !== 'DAY'
  return (
    <div
      className="pointer-events-auto border border-acc/40 bg-bac text-acc px-16 py-8 lot-cal-alert"
      data-priority={priority}
    >
      <div className="flex justify-between items-baseline gap-8 tabular-nums">
        <span className="tracking-widest">
          <span className="lot-cal-blink">■</span> {priority}
        </span>
        <span className="opacity-60">{phaseLabel(alert.phase)}</span>
      </div>
      <div className="flex justify-between items-baseline gap-8 tabular-nums opacity-60">
        <span>
          {dayjs(e.date).format('DDMMMYY').toUpperCase()} · {e.time ? `${milTime(e.time)} HRS` : 'ALL DAY'}
        </span>
        {live && <span>{formatTMinus(alert.at - now)}</span>}
      </div>
      <div className="mt-4 mb-8 break-words">
        <span className="opacity-40 uppercase">{e.type} — </span>
        {e.text}
      </div>
      <div className="flex gap-16">
        <button className="opacity-60 hover:opacity-100 transition-opacity tracking-widest" onClick={onAck}>
          ACK
        </button>
        {e.type !== 'note' && (
          <button className="opacity-60 hover:opacity-100 transition-opacity tracking-widest" onClick={onDone}>
            DONE
          </button>
        )}
      </div>
    </div>
  )
}

// Minimal motion: one entry slide, a slow beacon on the priority marker.
if (typeof document !== 'undefined' && !document.getElementById('lot-cal-alert-style')) {
  const style = document.createElement('style')
  style.id = 'lot-cal-alert-style'
  style.textContent = `
    .lot-cal-alert { animation: lotCalIn 0.35s ease-out; }
    .lot-cal-blink { animation: lotCalBlink 1.2s steps(2, start) infinite; }
    .lot-cal-alert[data-priority="ROUTINE"] .lot-cal-blink { animation: none; opacity: 0.5; }
    @keyframes lotCalIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes lotCalBlink { to { visibility: hidden; } }
    @media (prefers-reduced-motion: reduce) {
      .lot-cal-alert, .lot-cal-blink { animation: none !important; }
    }
  `
  document.head.appendChild(style)
}
