/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar Alert Center — app-level watch officer.
 *
 * Mounted once at the app root (not inside System, which unmounts when
 * inactive) so alerts fire on every tab. Ticks every 15s and on tab focus,
 * fires each (entry, phase) exactly once, writes a calendar_alert record to
 * the Log, and holds the alert on screen until the operator acts on it.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import {
  AckAction,
  AlertPhase,
  CalendarEntry,
  alertKey,
  buildEntries,
  dueAlerts,
  dueAt,
  firedAlertKeys,
  formatCountdown,
  formatDTG,
  typeCode,
} from '#client/utils/calendar'

const TICK_MS = 15_000
const SNOOZE_MIN = 5
const FIRED_KEY = 'lot_cal_fired_v1'
const MAX_VISIBLE = 3

type ActiveAlert = {
  key: string
  entry: CalendarEntry
  phase: AlertPhase
  lateMin: number
  firedAt: Date
  snoozedUntil?: number
}

// ── local fired-memory (shared across tabs via localStorage) ────────────────
function readLocalFired(): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw)
    return new Set(Array.isArray(arr) ? arr : [])
  } catch {
    return new Set()
  }
}

function writeLocalFired(set: Set<string>) {
  try {
    // Keep memory bounded — the server log is the long-term record.
    localStorage.setItem(FIRED_KEY, JSON.stringify(Array.from(set).slice(-400)))
  } catch {}
}

// ── signal channels ─────────────────────────────────────────────────────────
function chirp(urgent: boolean) {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const pulses = urgent ? 3 : 2
    for (let i = 0; i < pulses; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = urgent ? 1320 : 880
      gain.gain.value = 0.03
      osc.connect(gain).connect(ctx.destination)
      const t = ctx.currentTime + i * 0.16
      osc.start(t)
      osc.stop(t + 0.07)
    }
    setTimeout(() => ctx.close?.(), 1200)
  } catch {}
}

function systemNotify(title: string, body: string, tag: string) {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return
    if (!document.hidden) return // on-screen alert already covers a visible tab
    new Notification(title, { body, tag, silent: false })
  } catch {}
}

function phaseLabel(phase: AlertPhase, lateMin: number): string {
  if (phase === 'T-15') return 'T-15'
  if (phase === 'DAY') return 'DAY'
  return lateMin > 0 ? 'T+' + lateMin + 'M' : 'T-0'
}

function alertLogText(a: { entry: CalendarEntry; phase: AlertPhase; lateMin: number }, at: Date) {
  const when = a.entry.time ? a.entry.time : 'ALL-DAY'
  return `[CAL-ALERT] ${phaseLabel(a.phase, a.lateMin)} · ${typeCode(a.entry.type)} · ${a.entry.text} · ${when} · ${formatDTG(at)}`
}

export function CalendarAlertCenter() {
  const queryClient = useQueryClient()
  const { data: calLogs, isSuccess } = useCalendar()
  const { mutate: createLog } = useCreateLog()

  const [alerts, setAlerts] = React.useState<ActiveAlert[]>([])
  const [now, setNow] = React.useState(() => new Date())

  const entries = React.useMemo(() => buildEntries(calLogs || []), [calLogs])
  const serverFired = React.useMemo(() => firedAlertKeys(calLogs || []), [calLogs])

  const refresh = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }, [queryClient])

  const sweep = React.useCallback(() => {
    if (!isSuccess) return // never fire against an unloaded ledger
    const at = new Date()
    setNow(at)

    // Re-read local memory right before firing — another tab may have fired.
    const local = readLocalFired()
    const fired = new Set<string>([...serverFired, ...local])
    const due = dueAlerts(entries, at, fired)
    if (!due.length) return

    due.forEach((d) => local.add(alertKey(d.entry.id, d.phase)))
    writeLocalFired(local)

    const fresh: ActiveAlert[] = due.map((d) => ({
      key: alertKey(d.entry.id, d.phase),
      entry: d.entry,
      phase: d.phase,
      lateMin: d.lateMin,
      firedAt: at,
    }))

    setAlerts((prev) => {
      // A T-0 supersedes a still-open T-15 for the same entry.
      const ids = new Set(fresh.map((f) => f.entry.id))
      return [...prev.filter((p) => !ids.has(p.entry.id)), ...fresh]
    })

    const urgent = due.some((d) => d.phase === 'T-0')
    chirp(urgent)

    due.forEach((d) => {
      systemNotify(
        `LOT CAL // ${phaseLabel(d.phase, d.lateMin)} // ${typeCode(d.entry.type)}`,
        `${d.entry.text}${d.entry.time ? ' — ' + d.entry.time : ''}`,
        alertKey(d.entry.id, d.phase)
      )
      createLog(
        {
          text: alertLogText(d, at),
          event: 'calendar_alert',
          metadata: {
            entryId: d.entry.id,
            phase: d.phase,
            lateMin: d.lateMin,
            entryType: d.entry.type,
            date: d.entry.date,
            time: d.entry.time,
            text: d.entry.text,
          },
        },
        { onSuccess: refresh }
      )
    })
  }, [isSuccess, entries, serverFired, createLog, refresh])

  // Heartbeat: interval + wake on focus / visibility return.
  const sweepRef = React.useRef(sweep)
  sweepRef.current = sweep
  React.useEffect(() => {
    const run = () => sweepRef.current()
    run()
    const id = window.setInterval(run, TICK_MS)
    const onVis = () => {
      if (!document.hidden) run()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('focus', run)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('focus', run)
    }
  }, [])

  // Sweep as soon as the ledger loads or changes (new entry created).
  React.useEffect(() => {
    sweep()
  }, [sweep])

  // Drop alerts whose entry was closed elsewhere (widget, other device).
  React.useEffect(() => {
    const open = new Set(entries.filter((e) => e.status === 'open').map((e) => e.id))
    setAlerts((prev) => {
      const next = prev.filter((a) => open.has(a.entry.id))
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  const act = (alert: ActiveAlert, action: AckAction | 'snooze') => {
    if (action === 'snooze') {
      setAlerts((prev) =>
        prev.map((a) =>
          a.key === alert.key ? { ...a, snoozedUntil: Date.now() + SNOOZE_MIN * 60000 } : a
        )
      )
      return
    }
    setAlerts((prev) => prev.filter((a) => a.key !== alert.key))
    const verb = action === 'done' ? 'DONE' : action === 'cancel' ? 'CANCEL' : 'ACK'
    createLog(
      {
        text: `[CAL-${verb}] ${typeCode(alert.entry.type)} · ${alert.entry.text} · ${formatDTG(new Date())}`,
        event: 'calendar_ack',
        metadata: {
          entryId: alert.entry.id,
          action,
          phase: alert.phase,
          entryType: alert.entry.type,
          date: alert.entry.date,
          time: alert.entry.time,
          text: alert.entry.text,
        },
      },
      { onSuccess: refresh }
    )
  }

  const visible = alerts.filter((a) => !a.snoozedUntil || a.snoozedUntil <= now.getTime())
  if (!visible.length) return null

  return (
    <div
      className="fixed z-50 bottom-16 right-16 left-16 tablet:left-auto tablet:w-[24rem] flex flex-col gap-8 pointer-events-none"
      role="alert"
      aria-live="assertive"
    >
      {visible.slice(-MAX_VISIBLE).map((a) => {
        const urgent = a.phase === 'T-0'
        const due = dueAt(a.entry)
        return (
          <div
            key={a.key}
            className={cn(
              'pointer-events-auto bg-[var(--base-color)] grid-fill-light text-acc',
              'border px-16 py-8 tabular-nums',
              urgent ? 'border-acc/60' : 'border-acc/20'
            )}
          >
            <div className="flex justify-between items-baseline gap-8 uppercase tracking-widest">
              <span className="flex items-baseline gap-8">
                <span className={cn(urgent && 'animate-pulse')}>■</span>
                <span>CAL // {phaseLabel(a.phase, a.lateMin)}</span>
              </span>
              <span className="opacity-40">{formatDTG(a.firedAt)}</span>
            </div>
            <div className="mt-8">
              <span className="opacity-40 uppercase tracking-widest mr-8">{typeCode(a.entry.type)}</span>
              <span>{a.entry.text}</span>
            </div>
            <div className="opacity-40 mt-4 uppercase tracking-widest">
              {a.entry.time ? `${a.entry.time} · ` : 'ALL-DAY · '}
              {due.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short' })}
              {a.entry.time && ` · ${formatCountdown(a.entry, now)}`}
            </div>
            <div className="flex gap-16 mt-8 uppercase tracking-widest">
              <button className="hover:opacity-100 opacity-80" onClick={() => act(a, 'ack')}>
                Ack
              </button>
              {a.entry.type !== 'note' && (
                <button className="hover:opacity-100 opacity-60" onClick={() => act(a, 'done')}>
                  Done
                </button>
              )}
              <button className="hover:opacity-100 opacity-40" onClick={() => act(a, 'snooze')}>
                +{SNOOZE_MIN}M
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
