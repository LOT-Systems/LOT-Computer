/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar Alert Center
 *
 * Mounted once at app root so alerts fire on every tab, not only System.
 *   1. Engine — every 15s (and on tab wake) computes due alerts from
 *      calendar logs, dedupes against Log history + a local ledger, writes a
 *      `calendar_alert` log and raises a toast.
 *   2. Toast — terminal-style, military message format. FLASH alerts stay
 *      until acknowledged; IMMEDIATE 45s; ROUTINE 20s.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { useCreateLog, useLogs } from '#client/queries'
import * as stores from '#client/stores'
import { cn } from '#client/utils'
import {
  $calendarAlerts,
  dismissCalendarAlert,
  ledgerClaim,
  ledgerKeys,
  pushCalendarAlert,
  type ActiveAlert,
} from '#client/stores/calendarAlerts'
import {
  callSign,
  dueAlerts,
  entryMoment,
  firedAlertKeys,
  formatCountdown,
  militaryDTG,
  parseEntries,
  STAGE_LABEL,
  stagePriority,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const AUTO_DISMISS: Record<ActiveAlert['priority'], number | null> = {
  FLASH: null,
  IMMEDIATE: 45_000,
  ROUTINE: 20_000,
}

function chirp(priority: ActiveAlert['priority']) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const tones = priority === 'FLASH' ? [880, 660, 880] : [660, 880]
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = freq
      const t0 = ctx.currentTime + i * 0.14
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.05, t0 + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + 0.12)
    })
    setTimeout(() => ctx.close().catch(() => {}), 1000)
  } catch {
    // Audio blocked — visual alert still stands.
  }
}

function desktopNotify(alert: ActiveAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    if (!document.hidden) return // on-screen toast is enough
    new Notification(`${alert.priority} · ${STAGE_LABEL[alert.stage]}`, {
      body: `${alert.type.toUpperCase()} // ${alert.text}${alert.time ? ` · ${alert.time}` : ''}`,
      tag: alert.key,
    })
  } catch {
    // Notifications unsupported in this context.
  }
}

function useCalendarAlertEngine() {
  const queryClient = useQueryClient()
  const { data: logs } = useLogs()
  const { mutate: createLog } = useCreateLog()
  const isSoundOn = useStore(stores.isSoundOn)

  const logsRef = React.useRef(logs)
  logsRef.current = logs
  const soundRef = React.useRef(isSoundOn)
  soundRef.current = isSoundOn

  const tick = React.useCallback(() => {
    const current = logsRef.current
    if (!current) return // logs not loaded yet — never fire blind
    const now = Date.now()
    const entries = parseEntries(current)
    const fired = firedAlertKeys(current)
    ledgerKeys().forEach(k => fired.add(k))

    const { fire, retire } = dueAlerts(entries, fired, now)
    if (retire.length) ledgerClaim(retire.map(a => a.key), now)
    if (!fire.length) return

    const claimed = new Set(ledgerClaim(fire.map(a => a.key), now))
    const byId = new Map(entries.map(e => [e.id, e]))

    for (const a of fire) {
      if (!claimed.has(a.key)) continue // another tab got it
      const entry = byId.get(a.entryId)
      if (!entry) continue
      const priority = stagePriority(a.stage)
      const active: ActiveAlert = {
        key: a.key,
        entryId: entry.id,
        stage: a.stage,
        priority,
        type: entry.type,
        text: entry.text,
        date: entry.date,
        time: entry.time,
        firedAt: now,
      }
      pushCalendarAlert(active)
      desktopNotify(active)
      if (soundRef.current && priority !== 'ROUTINE') chirp(priority)

      createLog(
        {
          text: `[ALERT] ${STAGE_LABEL[a.stage]} · ${entry.type.toUpperCase()}: ${entry.text}${entry.time ? ` · ${entry.time}` : ''} · ${militaryDTG(now)}`,
          event: 'calendar_alert',
          metadata: {
            alertKey: a.key,
            entryId: entry.id,
            stage: a.stage,
            priority,
            entryType: entry.type,
            text: entry.text,
            date: entry.date,
            time: entry.time,
            dtg: militaryDTG(now),
          },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
    }
  }, [createLog, queryClient])

  // Run once logs arrive / change (new entry, status change).
  React.useEffect(() => {
    tick()
  }, [logs, tick])

  React.useEffect(() => {
    const id = setInterval(tick, TICK_MS)
    const onWake = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onWake)
    window.addEventListener('focus', onWake)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onWake)
      window.removeEventListener('focus', onWake)
    }
  }, [tick])
}

const TOAST_CSS = `
@keyframes lotCalBlink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
@keyframes lotCalIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
.lot-cal-blink { animation: lotCalBlink 1s steps(1) infinite }
.lot-cal-in { animation: lotCalIn 180ms ease-out }
`

function AlertToast({ alert }: { alert: ActiveAlert }) {
  const [now, setNow] = React.useState(Date.now())

  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  React.useEffect(() => {
    const ttl = AUTO_DISMISS[alert.priority]
    if (ttl === null) return
    const id = setTimeout(() => dismissCalendarAlert(alert.key), ttl)
    return () => clearTimeout(id)
  }, [alert.key, alert.priority])

  const target = entryMoment(alert.date, alert.time)
  const isFlash = alert.priority === 'FLASH'

  return (
    <div
      role="alert"
      aria-live={isFlash ? 'assertive' : 'polite'}
      className={cn(
        'lot-cal-in w-full border bg-[var(--base-color)] text-acc px-16 py-8 uppercase tracking-wider',
        isFlash ? 'border-acc' : 'border-acc/40'
      )}
    >
      <div className="flex justify-between items-baseline gap-16 opacity-60">
        <span>
          <span className={isFlash ? 'lot-cal-blink' : undefined}>■</span> {alert.priority}
        </span>
        <span className="tabular-nums">{callSign(alert.entryId)}</span>
      </div>
      <div className="mt-4 flex justify-between items-baseline gap-16">
        <span>{STAGE_LABEL[alert.stage]}</span>
        {alert.time && <span className="tabular-nums">{formatCountdown(target, now)}</span>}
      </div>
      <div className="mt-4 normal-case tracking-normal break-words">
        <span className="uppercase tracking-wider opacity-40">{alert.type} // </span>
        {alert.text}
      </div>
      <div className="mt-4 opacity-40 tabular-nums">
        {alert.time ? `${alert.time} LCL · ` : ''}
        {militaryDTG(target)}
      </div>
      <div className="mt-8 flex justify-end">
        <button
          className="opacity-60 hover:opacity-100 transition-opacity"
          onClick={() => dismissCalendarAlert(alert.key)}
        >
          [ ACK ]
        </button>
      </div>
    </div>
  )
}

export function CalendarAlertCenter() {
  useCalendarAlertEngine()
  const alerts = useStore($calendarAlerts)

  if (alerts.length === 0) return null

  return (
    <>
      <style>{TOAST_CSS}</style>
      <div className="fixed bottom-16 right-16 left-16 desktop:left-auto desktop:w-[360px] z-50 flex flex-col gap-8">
        {alerts.map(a => (
          <AlertToast key={a.key} alert={a} />
        ))}
      </div>
    </>
  )
}
