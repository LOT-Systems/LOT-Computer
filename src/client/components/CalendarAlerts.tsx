/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar Alerts — app-wide alert host for the Calendar widget.
 *
 * Mounted once at the app root so alerts fire on every tab, not only on
 * System. Every 15s it folds the calendar feed and fires due alerts:
 *   ROUTINE   — DAY brief for all-day entries (on the day)
 *   IMMEDIATE — T-15 warning for timed entries
 *   FLASH     — T-0 for timed entries (stays until ACK)
 *
 * Dedup is two-layer: localStorage (same device, cross-tab) and
 * calendar_alert logs (cross-device). T-0 and DAY alerts are written to
 * the Log; T-15 is ephemeral.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import {
  alertLogText,
  buildEntries,
  dueAlerts,
  firedKeysFromLogs,
  formatCountdown,
  formatDTG,
  type CalendarAlert,
} from '#client/utils/calendar'

const FIRED_KEY = 'lot_calendar_fired_v1'
const FIRED_TTL_MS = 7 * 24 * 60 * 60 * 1000
const TICK_MS = 15 * 1000
const AUTO_DISMISS_MS = 20 * 1000
const MAX_VISIBLE = 3

function readFired(): Record<string, number> {
  try {
    const raw = localStorage.getItem(FIRED_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeFired(map: Record<string, number>, now: number) {
  try {
    const pruned: Record<string, number> = {}
    for (const [k, t] of Object.entries(map)) {
      if (typeof t === 'number' && now - t < FIRED_TTL_MS) pruned[k] = t
    }
    localStorage.setItem(FIRED_KEY, JSON.stringify(pruned))
  } catch {
    /* storage unavailable — log-based dedup still applies */
  }
}

function systemNotify(a: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return
    if (!document.hidden) return // in-app alert is already visible
    const n = new Notification(`${a.precedence} · ${a.phase}`, {
      body: `${a.entry.type.toUpperCase()} // ${a.entry.text}${a.entry.time ? ` · ${a.entry.time}` : ''}`,
      tag: a.key,
      requireInteraction: a.precedence === 'FLASH',
    })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {
    /* Notification constructor unsupported (e.g. some mobile browsers) */
  }
}

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const { data: logs, isSuccess } = useCalendar()
  const { mutate: createLog } = useCreateLog()
  const [active, setActive] = React.useState<CalendarAlert[]>([])
  const [now, setNow] = React.useState(() => Date.now())

  const entries = React.useMemo(() => buildEntries(logs || []), [logs])
  const loggedKeys = React.useMemo(() => firedKeysFromLogs(logs || []), [logs])

  const writeStatus = React.useCallback(
    (a: CalendarAlert, status: 'done') => {
      createLog(
        {
          text: `[STATUS] ${a.entry.type}: ${a.entry.text} — ${status.toUpperCase()}`,
          event: 'calendar_status',
          metadata: { refId: a.entryId, status, date: a.entry.date, time: a.entry.time },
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

  const fire = React.useCallback(
    (a: CalendarAlert, t: number) => {
      setActive(prev => (prev.some(x => x.key === a.key) ? prev : [...prev, a]))
      systemNotify(a)
      if (a.precedence === 'FLASH') {
        try {
          // Browsers block vibrate before the first user gesture.
          const ua = (navigator as any).userActivation
          if (!ua || ua.hasBeenActive) navigator.vibrate?.([80, 40, 80])
        } catch { /* noop */ }
      }
      if (a.phase === 'T-15') return
      createLog(
        {
          text: alertLogText(a),
          event: 'calendar_alert',
          metadata: {
            refId: a.entryId,
            phase: a.phase,
            precedence: a.precedence,
            date: a.entry.date,
            time: a.entry.time,
            entryType: a.entry.type,
            text: a.entry.text,
            dtg: formatDTG(t),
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

  // Scheduler — never fires before the feed has loaded (dedup depends on it).
  React.useEffect(() => {
    if (!isSuccess) return
    const check = () => {
      const t = Date.now()
      setNow(t)
      const local = readFired()
      const fired = new Set<string>([...loggedKeys, ...Object.keys(local)])
      const due = dueAlerts(entries, t, fired)
      if (!due.length) return
      due.forEach(a => { local[a.key] = t })
      writeFired(local, t) // claim before side effects so other tabs skip
      due.forEach(a => fire(a, t))
    }
    check()
    const id = setInterval(check, TICK_MS)
    const onVis = () => { if (!document.hidden) check() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [isSuccess, entries, loggedKeys, fire])

  // Drop alerts whose entry was completed/cancelled elsewhere.
  React.useEffect(() => {
    setActive(prev => {
      const next = prev.filter(a => entries.find(e => e.id === a.entryId)?.status === 'scheduled')
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  // Live clock for countdowns while an alert is on screen.
  React.useEffect(() => {
    if (!active.length) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active.length])

  // Non-FLASH alerts self-dismiss.
  React.useEffect(() => {
    const timers = active
      .filter(a => a.precedence !== 'FLASH')
      .map(a => setTimeout(() => dismiss(a.key), AUTO_DISMISS_MS))
    return () => timers.forEach(clearTimeout)
  }, [active])

  const dismiss = (key: string) => setActive(prev => prev.filter(a => a.key !== key))

  if (!active.length) return null

  return (
    <div
      className="fixed top-16 right-16 left-16 phone:left-auto z-50 flex flex-col gap-8 phone:w-[22em] select-none"
      role="alert"
      aria-live="assertive"
    >
      <style>{`@keyframes lotCalBlink{0%,49%{opacity:1}50%,100%{opacity:.15}}`}</style>
      {active.slice(0, MAX_VISIBLE).map(a => {
        const isFlash = a.precedence === 'FLASH'
        return (
          <div
            key={a.key}
            className={cn(
              'bg-bac text-acc border px-16 py-8 tabular-nums',
              isFlash ? 'border-acc' : 'border-acc/30'
            )}
          >
            <div className="flex justify-between gap-8 mb-8">
              <span className="tracking-widest flex items-center gap-8">
                <span
                  className="inline-block w-8 h-8 bg-acc"
                  style={isFlash ? { animation: 'lotCalBlink 1s steps(1) infinite' } : { opacity: 0.4 }}
                />
                {a.precedence}
              </span>
              <span className="opacity-40">{formatDTG(now)}</span>
            </div>
            <div className="mb-8 break-words">
              <span className="opacity-40 uppercase tracking-widest">{a.entry.type}</span>
              <span className="opacity-40"> // </span>
              {a.entry.text}
            </div>
            <div className="flex justify-between items-baseline gap-8">
              <span className="opacity-60">
                {a.phase === 'DAY'
                  ? 'DAY BRIEF'
                  : `${formatCountdown(a.at + (a.phase === 'T-15' ? 15 * 60 * 1000 : 0), now)} · ${a.entry.time}`}
              </span>
              <span className="flex gap-16">
                {a.phase !== 'T-15' && (
                  <button
                    className="opacity-40 hover:opacity-100 transition-opacity"
                    onClick={() => { writeStatus(a, 'done'); dismiss(a.key) }}
                  >
                    DONE
                  </button>
                )}
                <button
                  className="hover:opacity-60 transition-opacity"
                  onClick={() => dismiss(a.key)}
                >
                  ACK
                </button>
              </span>
            </div>
          </div>
        )
      })}
      {active.length > MAX_VISIBLE && (
        <div className="text-acc/40 text-right">+{active.length - MAX_VISIBLE} QUEUED</div>
      )}
    </div>
  )
}
