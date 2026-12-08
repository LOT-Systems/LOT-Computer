/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert dispatcher — mounted once at the app root so alerts fire on
 * any tab (System, Settings, Log…). Every fired alert is written to Log as a
 * `calendar_alert` (server-side idempotent per key); failed writes are retried
 * on the next tick, so an offline moment never loses the record.
 *
 * Message precedence follows military traffic classes:
 *   ROUTINE  — all-day entry, morning of the day     (stage: day)
 *   PRIORITY — T-15 min before a timed task/call     (stage: prep)
 *   FLASH    — the moment a timed task/call is due   (stage: now)
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { cn } from '#client/utils'
import { useCalendar, readLocalFired, markLocalFired } from '#client/utils/calendar'
import {
  alertLogText,
  computeDueAlerts,
  formatCountdown,
  formatDTG,
  STAGE_LABEL,
  type CalendarDueAlert,
} from '#shared/utils/calendar'

const TICK_MS = 10 * 1000
const MAX_VISIBLE = 3

const PRECEDENCE: Record<CalendarDueAlert['stage'], string> = {
  day: 'ROUTINE',
  prep: 'PRIORITY',
  now: 'FLASH',
}

function playAlertTone(stage: CalendarDueAlert['stage']) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    // FLASH: three short pips · PRIORITY: two · ROUTINE: one
    const pips = stage === 'now' ? 3 : stage === 'prep' ? 2 : 1
    for (let i = 0; i < pips; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 1046
      gain.gain.value = 0.04
      osc.connect(gain).connect(ctx.destination)
      const t = ctx.currentTime + i * 0.18
      osc.start(t)
      osc.stop(t + 0.09)
    }
    setTimeout(() => ctx.close().catch(() => {}), 1000)
  } catch {
    /* audio blocked until user gesture — silent alert is fine */
  }
}

function systemNotify(alert: CalendarDueAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    if (!document.hidden) return
    new Notification(`${PRECEDENCE[alert.stage]} // ${STAGE_LABEL[alert.stage]}`, {
      body: `${alert.entry.type.toUpperCase()} — ${alert.entry.text}${alert.entry.time ? ` @ ${alert.entry.time}` : ''}`,
      tag: alert.key,
    })
  } catch {
    /* ignore */
  }
}

function CalendarAlertsInner() {
  const isSoundOn = useStore(stores.isSoundOn)
  const { entries, firedAlertKeys, setStatus, createLogAsync, isLoading } = useCalendar()
  const [active, setActive] = React.useState<CalendarDueAlert[]>([])
  const [now, setNow] = React.useState(() => Date.now())
  const pendingLog = React.useRef<Map<string, CalendarDueAlert>>(new Map())
  const inFlight = React.useRef<Set<string>>(new Set())
  // In-memory guard: holds even when localStorage is unavailable
  const sessionFired = React.useRef<Set<string>>(new Set())

  const flushLogs = React.useCallback(() => {
    pendingLog.current.forEach((alert, key) => {
      if (inFlight.current.has(key)) return
      inFlight.current.add(key)
      createLogAsync({
        text: alertLogText(alert),
        event: 'calendar_alert',
        metadata: {
          key,
          entryId: alert.entry.id,
          stage: alert.stage,
          entryType: alert.entry.type,
          date: alert.entry.date,
          time: alert.entry.time,
          text: alert.entry.text,
          dtg: formatDTG(alert.firesAt),
          late: alert.late,
        },
      })
        .then(() => pendingLog.current.delete(key))
        .catch(() => {
          /* keep in queue — retried next tick */
        })
        .finally(() => inFlight.current.delete(key))
    })
  }, [createLogAsync])

  const tick = React.useCallback(() => {
    const t = Date.now()
    setNow(t)
    if (isLoading) return
    const local = readLocalFired()
    const fired = new Set<string>([...firedAlertKeys, ...local.keys(), ...sessionFired.current])
    const due = computeDueAlerts(entries, fired, t)
    if (due.length > 0) {
      for (const a of due) {
        sessionFired.current.add(a.key)
        markLocalFired(a.key)
        pendingLog.current.set(a.key, a)
        systemNotify(a)
      }
      if (isSoundOn) playAlertTone(due[due.length - 1].stage)
      setActive(prev => {
        const keys = new Set(prev.map(p => p.key))
        // A newer stage for the same entry replaces the older banner
        const ids = new Set(due.map(d => d.entry.id))
        const kept = prev.filter(p => !ids.has(p.entry.id))
        return [...kept, ...due.filter(d => !keys.has(d.key))].slice(-MAX_VISIBLE)
      })
    }
    flushLogs()
  }, [entries, firedAlertKeys, isLoading, isSoundOn, flushLogs])

  React.useEffect(() => {
    tick()
    const id = setInterval(tick, TICK_MS)
    const onVis = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('online', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('online', tick)
    }
  }, [tick])

  // Drop banners for entries closed elsewhere (other tab / device)
  React.useEffect(() => {
    const open = new Set(entries.filter(e => e.status === 'active').map(e => e.id))
    setActive(prev => prev.filter(a => open.has(a.entry.id)))
  }, [entries])

  // 1s countdown only while a banner is on screen
  React.useEffect(() => {
    if (active.length === 0) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active.length])

  const dismiss = (key: string) => setActive(prev => prev.filter(a => a.key !== key))

  if (active.length === 0) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-16 right-16 left-16 sm:left-auto sm:w-[26rem] z-50 flex flex-col gap-8"
    >
      {active.map(alert => {
        const isFlash = alert.stage === 'now'
        return (
          <div
            key={alert.key}
            className={cn(
              'bg-bac text-acc border px-16 py-16 tabular-nums',
              isFlash ? 'border-acc' : 'border-acc/30'
            )}
          >
            <div className="flex justify-between items-baseline gap-8 uppercase tracking-wide sm:tracking-widest whitespace-nowrap">
              <span className="flex items-center gap-8">
                <span
                  aria-hidden="true"
                  className={cn('inline-block w-[0.5em] h-[0.5em] bg-acc', isFlash && 'animate-pulse')}
                />
                {PRECEDENCE[alert.stage]} // {STAGE_LABEL[alert.stage]}
              </span>
              <span className="opacity-40 tabular-nums">{formatDTG(alert.dueAt)}</span>
            </div>
            <div className="mt-8 break-words">
              <span className="opacity-40 uppercase">{alert.entry.type}</span>
              {' — '}
              {alert.entry.text}
              {alert.entry.time && <span className="opacity-40"> @ {alert.entry.time}</span>}
            </div>
            <div className="mt-8 flex justify-between items-baseline gap-16">
              <span className="opacity-60">
                {alert.entry.time ? formatCountdown(alert.dueAt - now) : 'ALL DAY'}
                {alert.late && <span className="opacity-60"> · LATE</span>}
              </span>
              <span className="flex gap-16 uppercase tracking-widest">
                <button className="opacity-40 hover:opacity-100 transition-opacity" onClick={() => dismiss(alert.key)}>
                  Ack
                </button>
                {alert.entry.type !== 'note' && (
                  <button
                    className="opacity-40 hover:opacity-100 transition-opacity"
                    onClick={() => {
                      setStatus(alert.entry, 'done')
                      dismiss(alert.key)
                    }}
                  >
                    Done
                  </button>
                )}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Silent boundary: an alert-layer failure must never take down the app shell */
class CalendarAlertsBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error) {
    console.error('[CalendarAlerts] crashed:', error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function CalendarAlerts() {
  return (
    <CalendarAlertsBoundary>
      <CalendarAlertsInner />
    </CalendarAlertsBoundary>
  )
}
