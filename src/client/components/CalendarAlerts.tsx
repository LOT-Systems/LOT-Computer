/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert watch + alert console.
 *
 * Mounted once at the App root (not inside System, which unmounts when its tab
 * is inactive), so scheduled entries are watched on every tab. When an entry's
 * stage comes due it:
 *   1. shows a military-style alert card (bottom-right, persistent until ACK),
 *   2. writes a `calendar_alert` row into the Log (the durable record),
 *   3. raises a system notification when the page is hidden (if permitted),
 *   4. plays a terse two/three-pulse tone when Time Chime is on.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { useCalendar, useCreateLog } from '#client/queries'
import {
  calendarAlerts,
  dismissCalendarAlert,
  dismissCalendarAlertsFor,
  markLocalFired,
  pushCalendarAlert,
  readLocalFired,
  restorePendingCalendarAlerts,
} from '#client/stores/calendar'
import {
  CalAlert,
  computeDueAlerts,
  formatCountdown,
  formatDTG,
  msUntilNextAlert,
  reduceCalendar,
  STAGE_LABEL,
} from '#client/utils/calendar'
import { playCalendarAlertTone } from '#client/utils/sovietChime'
import { cn } from '#client/utils'

const TICK_MS = 15 * 1000
const MAX_TIMEOUT_MS = 2 ** 31 - 1

function alertLogText(a: CalAlert): string {
  const when = a.entry.time ? `${a.entry.date} ${a.entry.time}` : a.entry.date
  return `[ALERT] ${a.stage} · ${a.entry.type.toUpperCase()} · ${a.entry.text} · ${when}`
}

function raiseSystemNotification(a: CalAlert) {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return
    if (!document.hidden) return
    const n = new Notification(`LOT · ${STAGE_LABEL[a.stage]} · ${a.entry.type.toUpperCase()}`, {
      body: a.entry.time ? `${a.entry.time} — ${a.entry.text}` : a.entry.text,
      tag: `lot-cal-${a.key}`,
      silent: true,
    })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch (_) {
    // Notification constructor unsupported (e.g. some mobile browsers).
  }
}

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const { data } = useCalendar()
  const { mutate: createLog } = useCreateLog()
  const isChimeOn = useStore(stores.isTimeChimeEnabled)
  const alerts = useStore(calendarAlerts)

  const state = React.useMemo(() => reduceCalendar(data || []), [data])

  const refresh = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }, [queryClient])

  const check = React.useCallback(() => {
    // Never fire before the ledger has loaded — we'd re-fire alerts the server
    // already recorded.
    if (!data) return
    const now = Date.now()
    const fired = new Set<string>(state.fired)
    Object.keys(readLocalFired(now)).forEach(k => fired.add(k))
    const due = computeDueAlerts(state.entries, now, fired)
    if (!due.length) return

    for (const a of due) {
      markLocalFired(a.key, now)
      pushCalendarAlert(a)
      raiseSystemNotification(a)
      createLog(
        {
          text: alertLogText(a),
          event: 'calendar_alert',
          metadata: {
            entryId: a.entryId,
            stage: a.stage,
            date: a.entry.date,
            time: a.entry.time,
            entryType: a.entry.type,
            text: a.entry.text,
            firedAt: new Date(now).toISOString(),
            dtg: formatDTG(now),
          },
        },
        { onSuccess: refresh }
      )
    }
    if (isChimeOn) playCalendarAlertTone(due.some(a => a.stage === 'T-0') ? 3 : 2)
  }, [data, state, isChimeOn, createLog, refresh])

  // Restore alerts that were on screen but not acknowledged before a reload,
  // as long as their entry is still open and the alert is still relevant.
  const restoredRef = React.useRef(false)
  React.useEffect(() => {
    if (!data || restoredRef.current) return
    restoredRef.current = true
    restorePendingCalendarAlerts(state.entries, Date.now())
  }, [data, state])

  // Drop cards whose entry was resolved elsewhere (widget, another device).
  React.useEffect(() => {
    if (!data) return
    const open = new Set(state.entries.filter(e => e.status === 'open').map(e => e.id))
    calendarAlerts.get().forEach(a => {
      if (!open.has(a.entryId)) dismissCalendarAlertsFor(a.entryId)
    })
  }, [data, state])

  // Heartbeat + a precise timeout aimed at the next stage boundary. The
  // heartbeat covers throttled background tabs and clock changes; the
  // timeout keeps foreground alerts on the second.
  React.useEffect(() => {
    check()
    const interval = window.setInterval(check, TICK_MS)
    let timeout: number | undefined
    const fired = new Set<string>(state.fired)
    Object.keys(readLocalFired()).forEach(k => fired.add(k))
    const next = msUntilNextAlert(state.entries, Date.now(), fired)
    if (next !== null && next < MAX_TIMEOUT_MS) {
      timeout = window.setTimeout(check, next + 250)
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(interval)
      if (timeout !== undefined) window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [check, state])

  // ESC acknowledges the newest alert.
  React.useEffect(() => {
    if (!alerts.length) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissCalendarAlert(alerts[alerts.length - 1].key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [alerts])

  const markDone = React.useCallback(
    (a: CalAlert) => {
      dismissCalendarAlertsFor(a.entryId)
      createLog(
        {
          text: `[SCHEDULE] done: ${a.entry.text}`,
          event: 'calendar_status',
          metadata: { entryId: a.entryId, status: 'done', date: a.entry.date, text: a.entry.text },
        },
        { onSuccess: refresh }
      )
    },
    [createLog, refresh]
  )

  if (!alerts.length) return null

  return (
    <div
      className="fixed z-50 bottom-16 right-16 left-16 phone:left-auto phone:w-[320px] flex flex-col gap-8"
      role="region"
      aria-label="Calendar alerts"
      aria-live="assertive"
    >
      {alerts.map(a => (
        <CalendarAlertCard
          key={a.key}
          alert={a}
          onAck={() => dismissCalendarAlert(a.key)}
          onDone={() => markDone(a)}
        />
      ))}
    </div>
  )
}

function CalendarAlertCard({
  alert,
  onAck,
  onDone,
}: {
  alert: CalAlert
  onAck: () => void
  onDone: () => void
}) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const isExecute = alert.stage === 'T-0'
  const isTimed = !!alert.entry.time

  return (
    <div
      role="alert"
      className={cn(
        'lot-cal-alert border bg-bac text-acc px-16 py-16 select-none',
        isExecute ? 'border-acc/60' : 'border-acc/30'
      )}
    >
      <div className="flex justify-between items-baseline gap-8 uppercase tracking-widest whitespace-nowrap">
        <span className="flex items-center gap-8">
          <span className={cn('lot-cal-alert-pip inline-block w-[6px] h-[6px] bg-acc', isExecute && 'lot-cal-alert-pip--hot')} />
          <span>{STAGE_LABEL[alert.stage]}</span>
        </span>
        <span className="opacity-40 tabular-nums">{formatDTG(alert.at)}</span>
      </div>

      <div className="mt-8 uppercase tracking-widest opacity-40 whitespace-nowrap">
        CAL · {alert.entry.type}
        {isTimed && <span className="tabular-nums"> · {alert.entry.time}</span>}
      </div>
      <div className="mt-4 break-words">{alert.entry.text}</div>

      {isTimed && (
        <div className="mt-8 tabular-nums tracking-widest">{formatCountdown(alert.target, now)}</div>
      )}

      <div className="mt-16 flex gap-16 uppercase tracking-widest">
        <button className="opacity-60 hover:opacity-100 transition-opacity" onClick={onAck}>
          Ack
        </button>
        {alert.entry.type !== 'note' && (
          <button className="opacity-60 hover:opacity-100 transition-opacity" onClick={onDone}>
            Done
          </button>
        )}
      </div>
    </div>
  )
}

// Entry + pip animation — injected once, mirrors EvolutionMilestoneToast pattern.
if (typeof document !== 'undefined' && !document.getElementById('lot-cal-alert-style')) {
  const style = document.createElement('style')
  style.id = 'lot-cal-alert-style'
  style.textContent = `
    .lot-cal-alert { animation: lotCalIn 0.28s steps(4, end); }
    .lot-cal-alert-pip--hot { animation: lotCalPip 1s steps(2, start) infinite; }
    @keyframes lotCalIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes lotCalPip { to { visibility: hidden; } }
    @media (prefers-reduced-motion: reduce) {
      .lot-cal-alert, .lot-cal-alert-pip--hot { animation: none; }
    }
  `
  document.head.appendChild(style)
}
