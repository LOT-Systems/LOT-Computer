/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert engine + notification surface.
 *
 * Mounted once at app root so alerts fire on every tab, not only System.
 * Every fired alert is written to Log as `calendar_alert`; that row is also the
 * cross-device dedupe ledger. A localStorage claim prevents two open browser
 * tabs from firing the same alert twice.
 */

import * as React from 'react'
import { useCalendarLedger } from '#client/hooks/useCalendarLedger'
import {
  dueAlerts,
  formatCountdown,
  formatDTG,
  stageLabel,
  type CalendarAlert,
} from '#client/utils/calendar'
import { cn } from '#client/utils'

const TICK_MS = 15 * 1000
const CLAIM_KEY = 'lot.calendar.fired.v1'
const CLAIM_TTL_MS = 3 * 24 * 60 * 60 * 1000
const MAX_VISIBLE = 3

function readClaims(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CLAIM_KEY)
    const obj = raw ? JSON.parse(raw) : {}
    return obj && typeof obj === 'object' ? obj : {}
  } catch {
    return {}
  }
}

/** Atomically-enough claim an alert key for this browser. false = already claimed. */
function claim(key: string, now: number): boolean {
  try {
    const claims = readClaims()
    if (claims[key]) return false
    for (const k of Object.keys(claims)) {
      if (now - claims[k] > CLAIM_TTL_MS) delete claims[k]
    }
    claims[key] = now
    localStorage.setItem(CLAIM_KEY, JSON.stringify(claims))
    return true
  } catch {
    return true // storage unavailable — fall back to the server ledger only
  }
}

function systemNotify(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const title = `LOT // ${stageLabel(alert.stage)}`
    const body = `${alert.entry.type.toUpperCase()} · ${formatDTG(alert.entry)}\n${alert.entry.text}`
    const opts: NotificationOptions = { body, tag: alert.key, requireInteraction: alert.stage === 'T-0' }
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, opts)).catch(() => {})
    } else {
      new Notification(title, opts)
    }
  } catch {
    /* notifications are best-effort */
  }
}

function CalendarAlertsEngine() {
  const { entries, firedKeys, isLoading, logAlert, setStatus } = useCalendarLedger()
  const [now, setNow] = React.useState(() => Date.now())
  const [active, setActive] = React.useState<CalendarAlert[]>([])

  // Clock: 15s tick + immediate re-check when the tab becomes visible again.
  React.useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, TICK_MS)
    const onVis = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  // Engine: find due alerts, claim, surface, log.
  React.useEffect(() => {
    if (isLoading) return
    const pending = dueAlerts(entries, now, firedKeys).filter((a) => !a.entryId.startsWith('tmp-'))
    if (!pending.length) return
    const fresh = pending.filter((a) => claim(a.key, now))
    if (!fresh.length) return

    setActive((prev) => {
      // A T-0 supersedes that entry's T-15 card.
      const ids = new Set(fresh.map((a) => a.entryId))
      return [...fresh, ...prev.filter((a) => !ids.has(a.entryId))]
    })
    for (const a of fresh) {
      logAlert(a).catch(() => {})
      if (document.hidden) systemNotify(a)
    }
    try { navigator.vibrate?.([90, 60, 90]) } catch { /* noop */ }
  }, [entries, firedKeys, now, isLoading, logAlert])

  // Drop cards whose entry was completed / scrubbed elsewhere.
  React.useEffect(() => {
    setActive((prev) => {
      const next = prev.filter((a) => {
        const e = entries.find((x) => x.id === a.entryId)
        return e && e.status === 'open'
      })
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  const ack = (key: string) => setActive((prev) => prev.filter((a) => a.key !== key))
  const done = (a: CalendarAlert) => {
    ack(a.key)
    setStatus(a.entry, 'done').catch(() => {})
  }

  if (!active.length) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[440px] flex flex-col gap-8 pointer-events-none"
    >
      {active.slice(0, MAX_VISIBLE).map((a) => {
        const isExec = a.stage === 'T-0'
        return (
          <div
            key={a.key}
            className={cn(
              'pointer-events-auto px-16 py-8 border bg-[var(--base-color)] grid-fill-light',
              'text-acc',
              isExec
                ? 'border-[rgb(var(--acc-color-default)/0.6)]'
                : 'border-[rgb(var(--acc-color-default)/0.2)]'
            )}
          >
            <div className="flex justify-between items-baseline gap-8 uppercase tracking-widest text-[0.85em]">
              <span className="flex items-baseline gap-8">
                <span className={cn('inline-block', isExec ? 'blink' : 'opacity-60')}>■</span>
                <span>CAL // {stageLabel(a.stage)}</span>
              </span>
              <span className="opacity-40 tabular-nums whitespace-nowrap">{formatDTG(a.entry)}</span>
            </div>
            <div className="mt-8 flex gap-8 items-baseline">
              <span className="opacity-40 uppercase tracking-widest text-[0.85em]">{a.entry.type}</span>
              <span className="break-words min-w-0">{a.entry.text}</span>
            </div>
            <div className="mt-8 flex justify-between items-baseline">
              <span className="opacity-40 tabular-nums">
                {a.entry.time ? formatCountdown(a.dueAt, now) : 'ALL DAY'}
              </span>
              <span className="flex gap-16 uppercase tracking-widest text-[0.85em]">
                <button className="opacity-60 hover:opacity-100" onClick={() => ack(a.key)}>
                  Ack
                </button>
                <button className="opacity-60 hover:opacity-100" onClick={() => done(a)}>
                  Done
                </button>
              </span>
            </div>
          </div>
        )
      })}
      {active.length > MAX_VISIBLE && (
        <div className="pointer-events-auto text-acc/40 uppercase tracking-widest text-[0.85em] text-center">
          +{active.length - MAX_VISIBLE} queued
        </div>
      )}
    </div>
  )
}

/** Root-mounted: a crash here must never take the app down — fail silent. */
class SilentBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.error('[CalendarAlerts] engine crashed:', err)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function CalendarAlerts() {
  return (
    <SilentBoundary>
      <CalendarAlertsEngine />
    </SilentBoundary>
  )
}
