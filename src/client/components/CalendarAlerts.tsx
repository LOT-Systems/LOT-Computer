/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * CalendarAlerts — global, tab-independent watch officer for the Calendar.
 *
 * Mounted once at the app root so alerts fire on every tab (System unmounts
 * when inactive). Every tick it folds the calendar feed, finds alerts that are
 * due (T-15 / T-0 / all-day 0900), raises an on-screen alert, records a
 * `calendar_alert` in the Log (idempotent server-side → cross-device dedupe)
 * and, if the tab is hidden, a system notification.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { useCalendarAction, useCalendarLogs } from '#client/queries'
import dayjs from '#client/utils/dayjs'
import { cn } from '#client/utils'
import {
  type DueAlert,
  deliveredFromLogs,
  foldEntries,
  formatCountdown,
  formatDTG,
  formatHrs,
  getDueAlerts,
  priorityOf,
  typeCode,
} from '#client/utils/calendar'

const TICK_MS = 20_000
const MAX_VISIBLE = 3
const LOCAL_KEY = 'lot.calendar.delivered'

function readLocalDelivered(): Set<string> {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function writeLocalDelivered(set: Set<string>) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(Array.from(set).slice(-400)))
  } catch {
    /* storage unavailable — server log still dedupes */
  }
}

/** Two short square-wave pips — a radio-net style attention tone. */
function playPips(flash: boolean) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const count = flash ? 3 : 2
    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 1320
      const t = ctx.currentTime + i * 0.16
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.1)
    }
    setTimeout(() => ctx.close().catch(() => {}), 1000)
  } catch {
    /* audio blocked — visual alert still shown */
  }
}

function systemNotify(alert: DueAlert) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const { entry, stage } = alert
    const title = `LOT · ${typeCode(entry.type)} ${stage === 't-15' ? 'T-15' : 'NOW'}`
    new Notification(title, {
      body: `${entry.text}\n${formatDTG(entry)} · ${formatHrs(entry.time)}`,
      tag: alert.key,
      silent: false,
    })
  } catch {
    /* notifications unsupported */
  }
}

export function CalendarAlerts() {
  const armed = useStore(stores.isCalendarAlertsArmed)
  const chime = useStore(stores.isTimeChimeEnabled)
  const queryClient = useQueryClient()
  const { data: logs } = useCalendarLogs({ enabled: armed })
  const { mutate: act } = useCalendarAction()

  const [alerts, setAlerts] = React.useState<DueAlert[]>([])
  const [now, setNow] = React.useState(() => dayjs())
  const deliveredRef = React.useRef<Set<string>>(readLocalDelivered())

  const entries = React.useMemo(() => foldEntries(logs || []), [logs])
  const serverDelivered = React.useMemo(() => deliveredFromLogs(logs || []), [logs])

  const check = React.useCallback(() => {
    if (!armed || !logs) return
    const t = dayjs()
    setNow(t)
    const delivered = new Set([...deliveredRef.current, ...serverDelivered])
    const due = getDueAlerts(entries, t, delivered)
    if (!due.length) return

    for (const a of due) {
      deliveredRef.current.add(a.key)
      act({ entryId: a.entry.id, action: 'alert', stage: a.stage })
      if (document.hidden) systemNotify(a)
    }
    writeLocalDelivered(deliveredRef.current)
    if (chime) playPips(due.some((a) => a.stage === 't-0'))
    setAlerts((prev) => {
      const keys = new Set(prev.map((p) => p.key))
      return [...due.filter((d) => !keys.has(d.key)), ...prev]
    })
    queryClient.invalidateQueries(['/api/logs'])
  }, [armed, logs, entries, serverDelivered, chime, act, queryClient])

  React.useEffect(() => {
    check()
    const id = window.setInterval(check, TICK_MS)
    const onVis = () => document.visibilityState === 'visible' && check()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [check])

  // Live countdown while any alert is on screen
  React.useEffect(() => {
    if (!alerts.length) return
    const id = window.setInterval(() => setNow(dayjs()), 1000)
    return () => window.clearInterval(id)
  }, [alerts.length])

  // Drop alerts whose entry got closed elsewhere (another tab/device)
  React.useEffect(() => {
    const open = new Set(entries.filter((e) => e.status === 'open').map((e) => e.id))
    setAlerts((prev) => {
      const next = prev.filter((a) => open.has(a.entry.id))
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  const dismiss = (key: string) => setAlerts((prev) => prev.filter((a) => a.key !== key))

  const complete = (a: DueAlert) => {
    dismiss(a.key)
    act(
      { entryId: a.entry.id, action: 'done' },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['/api/calendar'])
          queryClient.invalidateQueries(['/api/logs'])
        },
      }
    )
  }

  if (!armed || !alerts.length) return null

  const visible = alerts.slice(0, MAX_VISIBLE)
  const hidden = alerts.length - visible.length

  return (
    <div
      className="fixed top-16 right-16 left-16 phone:left-auto phone:w-[360px] z-50 flex flex-col gap-8 pointer-events-none"
      role="region"
      aria-label="Calendar alerts"
      aria-live="assertive"
    >
      {visible.map((a) => {
        const priority = priorityOf(a.entry.type)
        const isNow = a.stage === 't-0'
        return (
          <div
            key={a.key}
            role="alert"
            className={cn(
              'cal-alert pointer-events-auto relative',
              'border border-acc/40 bg-bac grid-fill-light text-acc',
              'px-16 py-16 tabular-nums',
              isNow && priority !== 'ROUTINE' && 'cal-alert-flash'
            )}
          >
            <div className="cal-alert-bar absolute left-0 top-0 bottom-0 w-4 bg-acc" />
            <div className="flex justify-between items-baseline text-[11px] tracking-[0.2em] uppercase opacity-60">
              <span>CAL ALERT · {priority}</span>
              <span>{isNow ? 'ON TIME' : 'T-15'}</span>
            </div>
            <div className="flex justify-between items-baseline mt-8 gap-16">
              <span className="uppercase tracking-widest">{typeCode(a.entry.type)}</span>
              <span className="tracking-widest">{formatCountdown(a.entry, now)}</span>
            </div>
            <div className="mt-4 break-words">{a.entry.text}</div>
            <div className="mt-4 text-[11px] tracking-[0.2em] uppercase opacity-40">
              {formatDTG(a.entry)} · {formatHrs(a.entry.time)}
            </div>
            <div className="flex gap-16 mt-16 text-[11px] tracking-[0.2em] uppercase">
              <button className="opacity-60 hover:opacity-100" onClick={() => dismiss(a.key)}>
                [ ACK ]
              </button>
              {a.entry.type !== 'note' && (
                <button className="opacity-60 hover:opacity-100" onClick={() => complete(a)}>
                  [ COMPLETE ]
                </button>
              )}
            </div>
          </div>
        )
      })}
      {hidden > 0 && (
        <div className="pointer-events-auto text-right text-[11px] tracking-[0.2em] uppercase opacity-40">
          +{hidden} QUEUED
        </div>
      )}
    </div>
  )
}
