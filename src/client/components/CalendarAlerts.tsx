/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { formatEntryTime, useCalendar } from '#client/hooks/useCalendar'
import { playCalendarAlert } from '#client/utils/sovietChime'
import {
  LATE_THRESHOLD_MS,
  activeAlerts,
  formatMissionClock,
  type CalendarAlert,
} from '#shared/utils/calendar'

const MAX_VISIBLE = 3
const RETRY_MS = 30 * 1000

const alertKey = (a: CalendarAlert) => `${a.entry.id}:${a.stage}`
const lateSec = (a: CalendarAlert) =>
  a.entry.time ? Math.floor(a.offset / 1000) : 0

async function notifySystem(alert: CalendarAlert, time: string) {
  if (!document.hidden || !('Notification' in window)) return
  if (Notification.permission !== 'granted') return
  const { entry, stage } = alert
  const title = `${stage === 'execute' ? 'EXECUTE' : 'STANDBY'} · ${entry.entryType.toUpperCase()}`
  const options = {
    body: `${time} — ${entry.text}`,
    // Same tag from every open tab, so the OS shows it once
    tag: alertKey(alert),
    icon: '/icon/icon-192.png',
  }
  // Mobile browsers only allow notifications through the service worker
  const registration = await navigator.serviceWorker?.getRegistration()
  if (registration) await registration.showNotification(title, options)
  else new Notification(title, options)
}

/** Event alerts. Mounted once at app level so they reach every tab. */
export function CalendarAlerts() {
  const { entries, act } = useCalendar()
  const is12h = useStore(stores.isTimeFormat12h)
  const isChimeOn = useStore(stores.isTimeChimeEnabled)
  const [alerts, setAlerts] = React.useState<CalendarAlert[]>([])
  const [dismissed, setDismissed] = React.useState<Set<string>>(new Set())
  const [failedId, setFailedId] = React.useState<string | null>(null)
  const announced = React.useRef(new Set<string>())
  const lastAttempt = React.useRef(new Map<string, number>())

  React.useEffect(() => {
    const tick = () => {
      const now = Date.now()
      const next = activeAlerts(entries, now)
      // Same empty array back means no re-render while nothing is due
      setAlerts((prev) => (next.length || prev.length ? next : prev))

      for (const alert of next) {
        const key = alertKey(alert)
        const { entry } = alert
        if (!announced.current.has(key)) {
          announced.current.add(key)
          // An alert already logged is one this page is only showing again
          if (!entry.alertedAt) {
            if (isChimeOn) playCalendarAlert(alert.stage).catch(() => {})
            notifySystem(
              alert,
              entry.time ? formatEntryTime(entry.time, is12h) : 'All day'
            ).catch(() => {})
          }
        }
        // Log the event; repeats until the server confirms it
        if (alert.stage === 'execute' && !entry.alertedAt) {
          if (now - (lastAttempt.current.get(entry.id) || 0) < RETRY_MS) continue
          lastAttempt.current.set(entry.id, now)
          act(entry.id, 'alert', lateSec(alert)).catch(() => {})
        }
      }
    }
    tick()
    const interval = setInterval(tick, 1000)
    // Background tabs are throttled; catch up the moment this one is shown
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [entries, act, is12h, isChimeOn])

  const respond = async (alert: CalendarAlert, action: 'ack' | 'start') => {
    // Standby closes on this screen only; the event itself still alerts
    if (action === 'ack' && alert.stage === 'standby') {
      setDismissed((prev) => new Set(prev).add(alertKey(alert)))
      return
    }
    setFailedId(null)
    try {
      await act(alert.entry.id, action, lateSec(alert))
    } catch {
      setFailedId(alert.entry.id)
    }
  }

  const open = alerts.filter((a) => !dismissed.has(alertKey(a)))
  if (!open.length) return null

  return (
    <div
      role="alert"
      className="fixed top-16 left-16 right-16 phone:left-auto phone:w-[360px] z-50 leading-[1.5rem] flex flex-col gap-8"
    >
      {open.slice(0, MAX_VISIBLE).map((alert) => {
        const { entry, stage, offset } = alert
        const isLate = !!entry.time && offset >= LATE_THRESHOLD_MS
        return (
          <div key={alertKey(alert)} className="bg-bac text-acc border border-acc rounded">
            <div className="flex justify-between gap-16 px-16 py-8 border-b border-acc/20 uppercase tracking-widest">
              <span>
                {stage === 'standby' ? 'Standby' : isLate ? 'Late' : 'Execute'}
                {' · '}
                {entry.entryType}
              </span>
              <span className="tabular-nums whitespace-nowrap" aria-hidden="true">
                {entry.time ? formatMissionClock(offset) : 'Today'}
              </span>
            </div>
            <div className="px-16 py-8">
              <div className="text-acc/40 tabular-nums">
                {entry.time ? formatEntryTime(entry.time, is12h) : 'All day'}
              </div>
              <div className="break-words">{entry.text}</div>
              <div className="flex gap-16 mt-8">
                <button className="uppercase tracking-widest hover:opacity-60" onClick={() => respond(alert, 'ack')}>
                  Ack
                </button>
                <button
                  className="uppercase tracking-widest text-acc/40 hover:text-acc"
                  onClick={() => respond(alert, 'start')}
                >
                  Start
                </button>
                {failedId === entry.id && <span className="text-acc/40">No link. Retry.</span>}
              </div>
            </div>
          </div>
        )
      })}
      {open.length > MAX_VISIBLE && (
        <div className="bg-bac text-acc/40 text-right">+{open.length - MAX_VISIBLE} more</div>
      )}
    </div>
  )
}
