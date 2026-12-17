/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * CAL//ALERT — app-wide calendar alert layer.
 *
 * Mounted once at the App root (not inside System, which unmounts when its
 * tab is inactive) so alerts fire on every route. Each tick evaluates the
 * alert windows from #shared/utils/calendar:
 *   T-15  · STAND BY   — 15 min before a timed entry
 *   T-0   · EXECUTE    — at the entry time (window: 30 min)
 *   D-DAY · ON DECK    — all-day entries, from 08:00 local
 * Each (entry, stage) is shown once per browser (localStorage) and logged
 * once per account (server-side idempotent /api/calendar/:id/alert).
 * When the tab is hidden, the browser Notification API is used if granted.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import * as stores from '#client/stores'
import { useCalendar, useSetCalendarStatus, reportCalendarAlert } from '#client/queries'
import {
  CalendarAlertStage,
  CalendarEntry,
  alertHeadline,
  countdown,
  dueAlerts,
  entryDate,
  milDate,
  milTime,
} from '#shared/utils/calendar'

const SEEN_KEY = 'lot_cal_alerts_seen_v1'
const SEEN_TTL = 3 * 24 * 60 * 60 * 1000
const TICK_MS = 15_000
const MAX_VISIBLE = 3

type ActiveAlert = { key: string; entry: CalendarEntry; stage: CalendarAlertStage; at: number }

const memSeen: Record<string, number> = {}

function loadSeen(): Record<string, number> {
  try {
    const raw = localStorage.getItem(SEEN_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? { ...parsed, ...memSeen } : { ...memSeen }
  } catch {
    return { ...memSeen }
  }
}

function markSeen(key: string) {
  const now = Date.now()
  memSeen[key] = now
  try {
    const seen = loadSeen()
    seen[key] = now
    for (const k of Object.keys(seen)) if (now - seen[k] > SEEN_TTL) delete seen[k]
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen))
  } catch {}
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx: AudioContext = new Ctx()
    // Two short square pulses — radio-net style
    ;[0, 0.18].forEach((offset, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = i === 0 ? 880 : 660
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset)
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + offset + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.12)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + offset)
      osc.stop(ctx.currentTime + offset + 0.14)
    })
    setTimeout(() => ctx.close().catch(() => {}), 800)
  } catch {}
}

function systemNotify(a: ActiveAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    new Notification(`CAL//ALERT ${alertHeadline(a.stage)}`, {
      body: `${a.entry.entryType.toUpperCase()} — ${a.entry.text}\n${milTime(a.entry.time)} · ${milDate(a.entry.date)}`,
      tag: a.key,
    })
  } catch {}
}

export function CalendarAlerts() {
  const queryClient = useQueryClient()
  const isSoundOn = useStore(stores.isSoundOn)
  const { data: entries } = useCalendar()
  const { mutate: setStatus } = useSetCalendarStatus()
  const [active, setActive] = React.useState<ActiveAlert[]>([])
  const [now, setNow] = React.useState(() => Date.now())

  const soundRef = React.useRef(isSoundOn)
  soundRef.current = isSoundOn

  const evaluate = React.useCallback(() => {
    if (!entries || entries.length === 0) return
    const seen = loadSeen()
    const t = Date.now()
    const due = dueAlerts(entries, t, (id, stage) => !!seen[`${id}:${stage}`])
    if (due.length === 0) return
    const fresh: ActiveAlert[] = due.map(({ entry, stage }) => ({
      key: `${entry.id}:${stage}`,
      entry,
      stage,
      at: t,
    }))
    fresh.forEach((a) => {
      markSeen(a.key)
      reportCalendarAlert(a.entry.id, a.stage)
        .then(() => queryClient.invalidateQueries(['/api/logs']))
        .catch(() => {})
      if (document.hidden) systemNotify(a)
    })
    if (soundRef.current) beep()
    setActive((prev) => {
      // A newer stage for the same entry replaces the older one (T-15 → T-0)
      const ids = new Set(fresh.map((a) => a.entry.id))
      return [...fresh, ...prev.filter((p) => !ids.has(p.entry.id))].slice(0, MAX_VISIBLE)
    })
  }, [entries, queryClient])

  // Evaluate immediately on data change, then every TICK_MS
  React.useEffect(() => {
    evaluate()
    const id = setInterval(evaluate, TICK_MS)
    const onVis = () => { if (!document.hidden) evaluate() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [evaluate])

  // Live countdown only while something is on screen
  React.useEffect(() => {
    if (active.length === 0) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active.length])

  const dismiss = (key: string) => setActive((prev) => prev.filter((a) => a.key !== key))

  const complete = (a: ActiveAlert) => {
    dismiss(a.key)
    setStatus(
      { id: a.entry.id, status: 'done' },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['/api/calendar'])
          queryClient.invalidateQueries(['/api/logs'])
        },
      }
    )
  }

  if (active.length === 0) return null

  return (
    <div
      className="fixed z-50 top-16 right-16 left-16 phone:left-auto flex flex-col gap-8 pointer-events-none"
      role="status"
      aria-live="assertive"
    >
      {active.map((a) => {
        const target = a.entry.time
          ? entryDate(a.entry.date, a.entry.time).getTime()
          : null
        return (
          <div
            key={a.key}
            className="pointer-events-auto bg-bac border border-acc/40 px-16 py-8 phone:w-[320px] uppercase tracking-wider text-acc"
            style={{ animation: 'calAlertIn 0.25s ease-out' }}
          >
            <div className="flex justify-between items-baseline gap-8 text-acc/60">
              <span>
                <span className={a.stage === 'T-0' ? 'blink' : undefined}>▲</span> CAL//ALERT
              </span>
              <span className="tabular-nums">
                {target !== null ? countdown(target, now) : milDate(a.entry.date)}
              </span>
            </div>
            <div className="mt-4">{alertHeadline(a.stage)}</div>
            <div className="mt-4 normal-case tracking-normal break-words">
              <span className="uppercase tracking-wider text-acc/60">{a.entry.entryType}</span>
              {' — '}
              {a.entry.text}
            </div>
            <div className="mt-4 text-acc/40 tabular-nums">
              {milTime(a.entry.time)} · {milDate(a.entry.date)}
            </div>
            <div className="mt-8 flex gap-16">
              <button className="hover:underline" onClick={() => dismiss(a.key)}>
                [ACK]
              </button>
              {a.entry.entryType !== 'note' && (
                <button className="text-acc/60 hover:underline" onClick={() => complete(a)}>
                  [DONE]
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const style = typeof document !== 'undefined' ? document.createElement('style') : null
if (style) {
  style.textContent = `
  @keyframes calAlertIn {
    from { opacity: 0; transform: translateY(-6px); }
    to { opacity: 1; transform: translateY(0); }
  }`
  document.head.appendChild(style)
}
