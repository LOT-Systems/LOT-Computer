/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert engine + banner. Mounted once at the app root so alerts fire
 * on every tab (System, Settings, Logs, Sync), not only when the widget is visible.
 *
 *  tick (15s + on focus) → computeDueAlerts → ledger mark → banner + Log entry
 *                                                         → chirp + OS notification (if armed)
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import type { Log } from '#shared/types'
import { useCreateLog, useLogs } from '#client/queries'
import {
  buildCalendarState,
  computeDueAlerts,
  alertLogText,
  statusLogText,
  entryStart,
  formatCountdown,
  militaryTime,
  type CalendarEntry,
  type StatusPhase,
} from '#client/utils/calendar'
import {
  $calendarAlerts,
  $calendarAlertsArmed,
  ackAlert,
  chirp,
  clearEntryAlerts,
  markFired,
  pushAlert,
  readFiredLedger,
  systemNotify,
} from '#client/stores/calendarAlerts'

const TICK_MS = 15_000
const LOGS_KEY = ['/api/logs']

/** Insert a freshly created log into the cached list without a full refetch. */
function insertLogIntoCache(queryClient: ReturnType<typeof useQueryClient>, log: Log | undefined) {
  if (!log || !log.id) return
  queryClient.setQueryData<Log[] | undefined>(LOGS_KEY, (old) => {
    if (!old) return old
    if (old.some((l) => l.id === log.id)) return old
    // Keep the editable empty note pinned on top of the Logs page.
    const head = old[0]
    const pinned = head && head.event === 'note' && !head.text
    return pinned ? [head, log, ...old.slice(1)] : [log, ...old]
  })
}

/** Shared mutations for the widget and the banner. */
export function useCalendarActions() {
  const queryClient = useQueryClient()
  const { mutate: createLog } = useCreateLog()

  const setStatus = React.useCallback(
    (entry: CalendarEntry, phase: StatusPhase) => {
      clearEntryAlerts(entry.id)
      createLog(
        {
          text: statusLogText(phase, entry),
          event: 'calendar_alert',
          metadata: {
            entryId: entry.id,
            phase,
            date: entry.date,
            time: entry.time,
            entryType: entry.type,
            text: entry.text,
          },
        },
        { onSuccess: (log) => insertLogIntoCache(queryClient, log) }
      )
    },
    [createLog, queryClient]
  )

  return { setStatus, insertLog: (log: Log) => insertLogIntoCache(queryClient, log) }
}

function useAlertEngine() {
  const queryClient = useQueryClient()
  const { data: logs, isSuccess } = useLogs()
  const { mutate: createLog } = useCreateLog()

  const state = React.useMemo(() => buildCalendarState(logs || []), [logs])
  const stateRef = React.useRef(state)
  stateRef.current = state
  const readyRef = React.useRef(false)
  readyRef.current = isSuccess

  const tick = React.useCallback(() => {
    // Never evaluate before the server state is known — the server's
    // calendar_alert logs are the cross-device dedupe source.
    if (!readyRef.current) return
    const { entries, firedKeys } = stateRef.current
    if (entries.length === 0) return

    const ledger = readFiredLedger()
    const fired = new Set<string>([...firedKeys, ...ledger])
    const due = computeDueAlerts(entries, new Date(), fired)

    for (const alert of due) {
      markFired(alert.key)
      pushAlert(alert)
      createLog(
        {
          text: alertLogText(alert.phase, alert.entry),
          event: 'calendar_alert',
          metadata: {
            entryId: alert.entryId,
            phase: alert.phase,
            date: alert.entry.date,
            time: alert.entry.time,
            entryType: alert.entry.type,
            text: alert.entry.text,
          },
        },
        { onSuccess: (log) => insertLogIntoCache(queryClient, log) }
      )
      if ($calendarAlertsArmed.get()) {
        chirp(alert.phase === 'T-0')
        systemNotify(
          `LOT · ${alert.phase} · ${alert.entry.type.toUpperCase()} · ${militaryTime(alert.entry.time)}`,
          alert.entry.text,
          alert.key
        )
      }
    }
  }, [createLog, queryClient])

  // Re-evaluate whenever the data changes (new entry, status change, first load).
  React.useEffect(() => {
    tick()
  }, [state, isSuccess, tick])

  React.useEffect(() => {
    const id = window.setInterval(tick, TICK_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [tick])
}

function useNow(active: boolean, intervalMs = 1000): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [active, intervalMs])
  return now
}

export function CalendarAlerts() {
  useAlertEngine()
  const alerts = useStore($calendarAlerts)
  const { setStatus } = useCalendarActions()
  const now = useNow(alerts.length > 0)

  // ESC acknowledges the top alert.
  React.useEffect(() => {
    if (alerts.length === 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ackAlert(alerts[0].key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [alerts])

  if (alerts.length === 0) return null

  const top = alerts[0]
  const { entry, phase } = top
  const urgent = phase === 'T-0'
  const countdown = entry.time ? formatCountdown(entryStart(entry).getTime(), now) : 'TODAY'

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label={`Calendar alert ${phase}: ${entry.text}`}
      className="fixed top-0 left-0 right-0 z-50 bg-acc text-bac px-16 py-8 select-none"
    >
      <div className="flex items-center justify-between gap-16 uppercase tracking-widest tabular-nums">
        <div className="flex items-center gap-8 whitespace-nowrap overflow-hidden">
          <span className={urgent ? 'animate-pulse' : 'opacity-60'} aria-hidden="true">
            {urgent ? '■' : '□'}
          </span>
          <span>CAL·ALERT</span>
          <span className="opacity-60">{phase}</span>
          <span className="opacity-60">{militaryTime(entry.time)}</span>
          <span>{countdown}</span>
        </div>
        <div className="flex items-center gap-16 whitespace-nowrap">
          {alerts.length > 1 && <span className="opacity-60">+{alerts.length - 1} Q</span>}
          <button className="hover:opacity-60 transition-opacity" onClick={() => setStatus(entry, 'DONE')}>
            Done
          </button>
          <button className="hover:opacity-60 transition-opacity" onClick={() => ackAlert(top.key)}>
            Ack
          </button>
        </div>
      </div>
      <div className="mt-1 truncate">
        <span className="uppercase tracking-widest opacity-60 mr-8">{entry.type}</span>
        {entry.text}
      </div>
    </div>
  )
}
