/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert monitor — mounted once at the app root so alerts fire on
 * every tab, not only while the System tab (and CalendarWidget) is mounted.
 *
 * Every fired alert is written to the Log as `calendar_alert`; that ledger plus
 * a localStorage mirror is the dedupe set, so an alert fires once per entry and
 * stage across reloads, tabs and devices.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCreateLog, useLogs } from '#client/queries'
import {
  alertLogText,
  buildEntries,
  dueAlerts,
  entryStart,
  firedFromLogs,
  formatCountdown,
  formatDTG,
  stageLabel,
  type DueAlert,
} from '#client/utils/calendar'

const CHECK_INTERVAL_MS = 15_000
const FIRED_STORAGE_KEY = 'lot.calendar.fired'
const ARMED_STORAGE_KEY = 'lot.calendar.armed'
const FIRED_MAX = 300
const MAX_VISIBLE = 3

// ─── Persistence helpers (all failure-tolerant) ─────────────────────────────

function readFired(): string[] {
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr.filter(k => typeof k === 'string') : []
  } catch {
    return []
  }
}

function markFired(keys: string[]) {
  try {
    const merged = Array.from(new Set([...readFired(), ...keys])).slice(-FIRED_MAX)
    localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(merged))
  } catch {}
}

export function isAlertsArmed(): boolean {
  try {
    return localStorage.getItem(ARMED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function setAlertsArmed(on: boolean) {
  try {
    localStorage.setItem(ARMED_STORAGE_KEY, on ? '1' : '0')
  } catch {}
  window.dispatchEvent(new Event('lot-calendar-armed'))
}

export function useAlertsArmed(): boolean {
  const [armed, setArmed] = React.useState(isAlertsArmed)
  React.useEffect(() => {
    const sync = () => setArmed(isAlertsArmed())
    window.addEventListener('lot-calendar-armed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('lot-calendar-armed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return armed
}

/** Arm from a user gesture so the browser allows the permission prompt + audio. */
export async function armAlerts(): Promise<void> {
  setAlertsArmed(true)
  try {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  } catch {}
  chirp(1)
}

// ─── Signal outputs ─────────────────────────────────────────────────────────

let audioCtx: AudioContext | null = null

/** Short square-wave double pulse. Quiet, unmistakable. */
function chirp(pulses = 2) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    audioCtx = audioCtx || new Ctx()
    const ctx = audioCtx!
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    for (let i = 0; i < pulses; i++) {
      const start = ctx.currentTime + i * 0.16
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = i % 2 === 0 ? 880 : 1320
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.04, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.11)
    }
  } catch {}
}

function systemNotify(a: DueAlert) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    new Notification(`CAL // ${stageLabel(a.stage)}`, {
      body: `${a.entry.type.toUpperCase()} · ${a.entry.text}\n${formatDTG(a.entry)}`,
      tag: a.key,
      silent: true,
    })
  } catch {}
}

// ─── Monitor + toast stack ──────────────────────────────────────────────────

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const { data: logs } = useLogs()
  const { mutate: createLog } = useCreateLog()
  const [active, setActive] = React.useState<DueAlert[]>([])
  const sessionFired = React.useRef(new Set<string>())
  const logsRef = React.useRef(logs)
  logsRef.current = logs

  const check = React.useCallback(() => {
    const current = logsRef.current
    if (!current) return // never alert before the ledger has loaded
    const entries = buildEntries(current)
    const fired = new Set<string>([
      ...firedFromLogs(current),
      ...readFired(),
      ...sessionFired.current,
    ])
    const due = dueAlerts(entries, new Date(), fired)
    if (due.length === 0) return

    // Claim before any async work so a second tab or tick can't double-fire.
    const keys = due.map(d => d.key)
    keys.forEach(k => sessionFired.current.add(k))
    markFired(keys)

    setActive(prev => [...due, ...prev].slice(0, MAX_VISIBLE))

    const armed = isAlertsArmed()
    if (armed) chirp(due.some(d => d.stage === 'T-0') ? 3 : 2)

    for (const a of due) {
      if (armed && document.hidden) systemNotify(a)
      createLog(
        {
          text: alertLogText(a),
          event: 'calendar_alert',
          metadata: {
            refId: a.entry.id,
            key: a.key,
            stage: a.stage,
            date: a.entry.date,
            time: a.entry.time,
            text: a.entry.text,
            entryType: a.entry.type,
            dtg: formatDTG(a.entry),
          },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
    }
  }, [createLog, queryClient])

  React.useEffect(() => {
    check()
    const id = window.setInterval(check, CHECK_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [check])

  // Re-check promptly when the ledger changes (new entry added close to its time).
  React.useEffect(() => {
    check()
  }, [logs, check])

  const ack = (key: string) => setActive(prev => prev.filter(a => a.key !== key))

  if (active.length === 0) return null

  return (
    <div
      className="fixed z-50 top-16 left-16 right-16 tablet:left-auto tablet:w-[22rem] flex flex-col gap-8 pointer-events-none"
      role="alert"
      aria-live="assertive"
    >
      {active.map(a => (
        <AlertCard key={a.key} alert={a} onAck={() => ack(a.key)} />
      ))}
    </div>
  )
}

const AUTO_STOW_MS = 5 * 60_000

function AlertCard({ alert, onAck }: { alert: DueAlert; onAck: () => void }) {
  const [now, setNow] = React.useState(() => Date.now())
  const timed = !!alert.entry.time

  React.useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000)
    const stow = window.setTimeout(onAck, AUTO_STOW_MS)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(stow)
    }
  }, [])

  const isExecute = alert.stage === 'T-0'

  return (
    <div className="pointer-events-auto px-16 py-8 border border-acc/40 bg-bac grid-fill-light text-acc">
      <div className="flex justify-between items-baseline gap-16 mb-4">
        <span className="tracking-widest">
          <span className={isExecute ? 'animate-pulse' : 'opacity-60'}>■</span> CAL // {stageLabel(alert.stage)}
        </span>
        {timed && (
          <span className="tabular-nums opacity-60">
            {formatCountdown(entryStart(alert.entry).getTime() - now)}
          </span>
        )}
      </div>
      <div className="mb-4 break-words">
        <span className="opacity-40 uppercase">{alert.entry.type}</span> · {alert.entry.text}
      </div>
      <div className="flex justify-between items-baseline gap-16">
        <span className="opacity-40 tabular-nums tracking-wider">DTG {formatDTG(alert.entry)}</span>
        <button className="opacity-60 hover:opacity-100 transition-opacity tracking-widest" onClick={onAck}>
          [ACK]
        </button>
      </div>
    </div>
  )
}
