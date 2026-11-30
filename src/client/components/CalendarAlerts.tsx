/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT·CAL Alert Console — global, tab-independent.
 *
 * Mounted once at the App root (System tab unmounts when inactive, so the
 * widget itself cannot own the clock). Every TICK it derives due alerts from
 * the Log, then for each new one:
 *   1. marks it fired locally (instant de-dup, survives a failed POST)
 *   2. writes a `calendar_alert` log (cross-device de-dup + Log record)
 *   3. raises the on-screen console, a system notification (if granted),
 *      and a short two-tone signal (if sound / time chime is enabled)
 *
 * /api/logs is unbounded, so the console boots from a localStorage mirror
 * and only subscribes to the logs query after BOOT_DELAY_MS.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { useCreateLog, useLogs } from '#client/queries'
import { cn } from '#client/utils'
import {
  type CalendarAlert,
  type CalendarEntry,
  buildEntries,
  dueAlerts,
  firedAlertKeys,
  formatClock,
  formatCountdown,
  formatDTG,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const BOOT_DELAY_MS = 8_000
const MIRROR_KEY = 'lot.cal.mirror.v1'
const FIRED_KEY = 'lot.cal.fired.v1'
const MAX_FIRED = 300
const MAX_VISIBLE = 3

export const CALENDAR_CHANGED_EVENT = 'lot:calendar-changed'

const RANK: Record<CalendarAlert['precedence'], number> = {
  ROUTINE: 0,
  PRIORITY: 1,
  IMMEDIATE: 2,
  FLASH: 3,
}

// ─── localStorage helpers (all guarded: private mode / quota) ────────────────

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

function readLocalFired(): string[] {
  const v = readJSON<unknown>(FIRED_KEY, [])
  return Array.isArray(v) ? v.filter((k): k is string => typeof k === 'string') : []
}

function markLocalFired(key: string) {
  const list = readLocalFired().filter(k => k !== key)
  list.push(key)
  writeJSON(FIRED_KEY, list.slice(-MAX_FIRED))
}

export function writeCalendarMirror(entries: CalendarEntry[]) {
  // Only open, not-long-past entries matter for alerting.
  const cutoff = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10)
  writeJSON(
    MIRROR_KEY,
    entries.filter(e => e.status === 'open' && e.date >= cutoff).slice(0, 200)
  )
}

// ─── Signal tone ─────────────────────────────────────────────────────────────

let audioCtx: AudioContext | null = null

function playSignal(precedence: CalendarAlert['precedence']) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    audioCtx = audioCtx || new Ctx()
    const ctx = audioCtx
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    // ROUTINE: 1 pip · PRIORITY: 2 · IMMEDIATE / FLASH: 3
    const pips = precedence === 'ROUTINE' ? 1 : precedence === 'PRIORITY' ? 2 : 3
    const t0 = ctx.currentTime + 0.05
    for (let i = 0; i < pips; i++) {
      const start = t0 + i * 0.22
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 660, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.16)
    }
  } catch {}
}

function systemNotify(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const clock = formatClock(alert.entry.time)
    new Notification(`LOT·CAL ${alert.precedence} · ${alert.stage}`, {
      body: `${clock} ${alert.entry.type.toUpperCase()} — ${alert.entry.text}`,
      tag: alert.key, // OS-level de-dup across tabs
      silent: false,
    })
  } catch {}
}

// ─── Component ───────────────────────────────────────────────────────────────

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const isSoundOn = useStore(stores.isSoundOn)
  const isTimeChimeEnabled = useStore(stores.isTimeChimeEnabled)
  const [booted, setBooted] = React.useState(false)
  const { data: logs } = useLogs({ enabled: booted })
  const { mutate: createLog } = useCreateLog()

  const [mirror, setMirror] = React.useState<CalendarEntry[]>(() => {
    const v = readJSON<unknown>(MIRROR_KEY, [])
    return Array.isArray(v) ? (v as CalendarEntry[]) : []
  })
  const [active, setActive] = React.useState<CalendarAlert[]>([])
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    const t = setTimeout(() => setBooted(true), BOOT_DELAY_MS)
    const onChanged = () => {
      setBooted(true)
      const v = readJSON<unknown>(MIRROR_KEY, [])
      if (Array.isArray(v)) setMirror(v as CalendarEntry[])
    }
    window.addEventListener(CALENDAR_CHANGED_EVENT, onChanged)
    return () => {
      clearTimeout(t)
      window.removeEventListener(CALENDAR_CHANGED_EVENT, onChanged)
    }
  }, [])

  // Logs are authoritative once loaded; refresh the mirror from them.
  const fromLogs = React.useMemo(() => (logs ? buildEntries(logs) : null), [logs])
  const loggedFired = React.useMemo(() => (logs ? firedAlertKeys(logs) : null), [logs])
  React.useEffect(() => {
    if (fromLogs) writeCalendarMirror(fromLogs)
  }, [fromLogs])

  const entries = fromLogs || mirror
  const entriesRef = React.useRef(entries)
  entriesRef.current = entries
  const loggedFiredRef = React.useRef(loggedFired)
  loggedFiredRef.current = loggedFired
  const audibleRef = React.useRef(isSoundOn || isTimeChimeEnabled)
  audibleRef.current = isSoundOn || isTimeChimeEnabled

  const tick = React.useCallback(() => {
    const t = Date.now()
    setNow(t)
    // Re-read local fired set every tick — another tab may have fired it.
    const fired = new Set(readLocalFired())
    loggedFiredRef.current?.forEach(k => fired.add(k))
    const due = dueAlerts(entriesRef.current, fired, t)
    if (!due.length) return

    for (const alert of due) {
      markLocalFired(alert.key)
      createLog(
        {
          text: `[ALERT] ${alert.precedence} ${alert.stage} · ${formatClock(alert.entry.time)} ${alert.entry.type}: ${alert.entry.text}`,
          event: 'calendar_alert',
          metadata: {
            key: alert.key,
            entryId: alert.entryId,
            stage: alert.stage,
            precedence: alert.precedence,
            dueAt: new Date(alert.dueAt).toISOString(),
            date: alert.entry.date,
            time: alert.entry.time,
            entryType: alert.entry.type,
            text: alert.entry.text,
          },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
      systemNotify(alert)
    }
    // One tone for the batch, at its highest precedence.
    if (audibleRef.current) {
      const top = due.reduce((a, b) => (RANK[b.precedence] > RANK[a.precedence] ? b : a))
      playSignal(top.precedence)
    }
    setActive(prev => {
      const byEntry = new Map(prev.map(a => [a.entryId, a]))
      for (const a of due) byEntry.set(a.entryId, a) // newer stage replaces older
      return Array.from(byEntry.values())
    })
  }, [createLog, queryClient])

  React.useEffect(() => {
    tick()
    const id = setInterval(tick, TICK_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [tick])

  // Re-evaluate immediately when the schedule changes.
  React.useEffect(() => {
    tick()
  }, [entries, loggedFired, tick])

  // Drop alerts whose entry was closed elsewhere (other device / widget).
  React.useEffect(() => {
    setActive(prev => {
      const open = new Set(entries.filter(e => e.status === 'open').map(e => e.id))
      const next = prev.filter(a => open.has(a.entryId))
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  const ack = React.useCallback((entryId: string) => {
    setActive(prev => prev.filter(a => a.entryId !== entryId))
  }, [])

  const markDone = React.useCallback(
    (alert: CalendarAlert) => {
      ack(alert.entryId)
      createLog(
        {
          text: `[SCHEDULE] done: ${alert.entry.text}`,
          event: 'calendar_status',
          metadata: { entryId: alert.entryId, status: 'done', via: 'alert', stage: alert.stage },
        },
        { onSuccess: () => queryClient.invalidateQueries(['/api/logs']) }
      )
    },
    [ack, createLog, queryClient]
  )

  // ESC acknowledges the top alert.
  React.useEffect(() => {
    if (!active.length) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const top = active.reduce((a, b) => (RANK[b.precedence] > RANK[a.precedence] ? b : a))
      ack(top.entryId)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, ack])

  if (!active.length) return null

  // Highest precedence on top, then soonest.
  const ordered = [...active].sort(
    (a, b) => RANK[b.precedence] - RANK[a.precedence] || a.dueAt - b.dueAt
  )
  const visible = ordered.slice(0, MAX_VISIBLE)
  const hidden = ordered.length - visible.length

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed z-50 top-16 right-16 left-16 sm:left-auto sm:w-[24rem] flex flex-col gap-8"
    >
      {visible.map(alert => (
        <AlertCard
          key={alert.key}
          alert={alert}
          now={now}
          onAck={() => ack(alert.entryId)}
          onDone={() => markDone(alert)}
        />
      ))}
      {hidden > 0 && (
        <div className="bg-bac border border-acc/40 text-acc/60 px-16 py-4 tabular-nums">
          +{hidden} QUEUED
        </div>
      )}
    </div>
  )
}

function AlertCard({
  alert,
  now,
  onAck,
  onDone,
}: {
  alert: CalendarAlert
  now: number
  onAck: () => void
  onDone: () => void
}) {
  const urgent = alert.precedence === 'IMMEDIATE' || alert.precedence === 'FLASH'
  return (
    <div
      className={cn(
        'bg-bac text-acc border px-16 py-8 tabular-nums uppercase tracking-wider',
        urgent ? 'border-acc' : 'border-acc/40'
      )}
    >
      <div className="flex justify-between items-baseline gap-8">
        <span className="flex items-baseline gap-8">
          <span className={cn('inline-block w-[0.6em] h-[0.6em] bg-acc', urgent && 'animate-pulse')} />
          <span>LOT·CAL</span>
          <span className={urgent ? 'text-acc' : 'text-acc/60'}>{alert.precedence}</span>
        </span>
        <span className="text-acc/40">{formatDTG(now)}</span>
      </div>
      <div className="flex justify-between items-baseline gap-8 mt-8 text-acc/60">
        <span>
          {alert.stage} · {alert.entry.type} · {formatClock(alert.entry.time)}
        </span>
        <span>{alert.entry.time ? formatCountdown(alert.dueAt, now) : 'TODAY'}</span>
      </div>
      <div className="mt-4 normal-case tracking-normal break-words">{alert.entry.text}</div>
      <div className="flex gap-16 mt-8">
        <button className="text-acc/60 hover:text-acc transition-opacity" onClick={onAck}>
          [ ACK ]
        </button>
        <button className="text-acc/60 hover:text-acc transition-opacity" onClick={onDone}>
          [ DONE ]
        </button>
      </div>
    </div>
  )
}
