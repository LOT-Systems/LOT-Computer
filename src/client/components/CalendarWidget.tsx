/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { Block, Button } from '#client/components/ui'
import { useCreateLog, useLogs } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  type CalendarAlert,
  type CalendarEntry,
  type EntryStatus,
  type EntryType,
  alertLogText,
  buildAgenda,
  buildCalendarState,
  dueAlerts,
  entryMoment,
  formatCountdown,
  formatDTG,
  formatHHMM,
  getMonthWeeks,
  nextTimedEntry,
  parseTimeInput,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const FIRED_KEY_PREFIX = 'lot.cal.fired.'
const FIRED_TTL_MS = 48 * 60 * 60 * 1000

// ─── Local fire-guard: survives reload + dedupes across tabs before the Log refetches ──
function claimAlert(key: string): boolean {
  try {
    const k = FIRED_KEY_PREFIX + key
    if (localStorage.getItem(k)) return false
    localStorage.setItem(k, String(Date.now()))
    return true
  } catch (_) {
    return true
  }
}

function pruneFiredKeys() {
  try {
    const cutoff = Date.now() - FIRED_TTL_MS
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && k.startsWith(FIRED_KEY_PREFIX) && Number(localStorage.getItem(k)) < cutoff) {
        localStorage.removeItem(k)
      }
    }
  } catch (_) {}
}

// ─── Signal tone: two short square-wave pips, FLASH gets three ──
function playAlertTone(precedence: CalendarAlert['precedence']) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const pips = precedence === 'FLASH' ? 3 : 2
    const t0 = ctx.currentTime + 0.02
    for (let i = 0; i < pips; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 880
      const start = t0 + i * 0.18
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.12)
    }
    setTimeout(() => { try { ctx.close() } catch (_) {} }, 1200)
  } catch (_) {}
}

function showSystemNotification(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    if (document.visibilityState === 'visible') return
    const e = alert.entry
    new Notification(`${alert.precedence} · ${e.type.toUpperCase()} · ${alert.stage}`, {
      body: `${e.text}${e.time ? ` · ${formatHHMM(e.time)}L` : ''}`,
      tag: `lot-cal-${alert.key}`,
    })
  } catch (_) {}
}

function requestNotificationPermission() {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  } catch (_) {}
}

function formatEntryWhen(e: Pick<CalendarEntry, 'date' | 'time'>, withYear = true): string {
  const d = dayjs(e.date)
  const base = d.format(withYear ? 'dddd, MMMM D, YYYY' : 'dddd, MMMM D')
  return e.time ? `${base} · ${formatHHMM(e.time)}` : base
}

// ─── Live clock — isolated so the 1 Hz tick re-renders only what needs it ──
function useNow(intervalMs = 1000): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    const onVis = () => setNow(Date.now())
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [intervalMs])
  return now
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog } = useCreateLog()
  const now = useNow(1000)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [timeError, setTimeError] = React.useState(false)
  const [armedId, setArmedId] = React.useState<string | null>(null)
  const [activeAlerts, setActiveAlerts] = React.useState<CalendarAlert[]>([])
  // Optimistic overlays until the Log refetch lands
  const [localStatus, setLocalStatus] = React.useState<Record<string, EntryStatus>>({})
  const sessionFired = React.useRef<Set<string>>(new Set())

  React.useEffect(() => { pruneFiredKeys() }, [])

  const { entries, firedAlerts } = React.useMemo(() => {
    const state = buildCalendarState(logs as any)
    const merged = state.entries.map(e => (localStatus[e.id] ? { ...e, status: localStatus[e.id] } : e))
    return { entries: merged, firedAlerts: state.firedAlerts }
  }, [logs, localStatus])

  const refetch = React.useCallback(() => {
    queryClient.refetchQueries(['/api/logs'])
  }, [queryClient])

  // ─── Alert engine ──────────────────────────────────────────────────────────
  React.useEffect(() => {
    const fired = new Set<string>([...firedAlerts, ...sessionFired.current])
    const due = dueAlerts(entries, fired, now)
    if (due.length === 0) return
    const fresh: CalendarAlert[] = []
    for (const alert of due) {
      sessionFired.current.add(alert.key)
      if (!claimAlert(alert.key)) continue
      fresh.push(alert)
      createLog({
        text: alertLogText(alert),
        event: 'calendar_alert',
        metadata: {
          ref: alert.entryId,
          stage: alert.stage,
          precedence: alert.precedence,
          date: alert.entry.date,
          time: alert.entry.time,
          entryType: alert.entry.type,
          text: alert.entry.text,
          dtg: formatDTG(alert.dueAt),
        },
      })
      showSystemNotification(alert)
    }
    if (fresh.length === 0) return
    playAlertTone(fresh.some(a => a.precedence === 'FLASH') ? 'FLASH' : fresh[0].precedence)
    setActiveAlerts(prev => {
      const keep = prev.filter(p => !fresh.some(f => f.entryId === p.entryId))
      return [...keep, ...fresh]
    })
    refetch()
  }, [now, entries, firedAlerts, createLog, refetch])

  // Drop banners for entries that were closed out
  React.useEffect(() => {
    setActiveAlerts(prev => {
      const next = prev.filter(a => entries.find(e => e.id === a.entryId)?.status === 'open')
      return next.length === prev.length ? prev : next
    })
  }, [entries])

  const acknowledge = (key: string) => setActiveAlerts(prev => prev.filter(a => a.key !== key))

  // ─── Derived views ───────────────────────────────────────────────────────────
  const { overdue, upcoming } = React.useMemo(() => buildAgenda(entries, now), [entries, Math.floor(now / 60000)])
  const next = React.useMemo(() => nextTimedEntry(entries, now), [entries, Math.floor(now / 60000)])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate && e.status !== 'scrub') : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => { if (e.status === 'open') set.add(e.date) })
    return set
  }, [entries])

  const today = dayjs(now).format('YYYY-MM-DD')
  const weeks = React.useMemo(() => getMonthWeeks(viewMonth.year(), viewMonth.month()), [viewMonth])

  // ─── Actions ─────────────────────────────────────────────────────────────────
  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    setTimeError(false)
  }

  const handleAddEntry = () => {
    if (!selectedDate || !entryText.trim()) return
    const time = entryTime.trim() ? parseTimeInput(entryTime) : null
    if (entryTime.trim() && !time) {
      setTimeError(true)
      return
    }
    const text = entryText.trim()
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog({
      text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` · ${formatHHMM(time)}L` : ''})`,
      event: 'calendar_entry',
      metadata: { date, time, text, entryType },
    }, {
      onSuccess: () => {
        refetch()
        try { recordCalendarSignal(entryType, date) } catch (_) {}
      },
    })

    if (time) requestNotificationPermission()
    setEntryText('')
    setEntryTime('')
    setTimeError(false)
    setIsAddingEntry(false)
  }

  const setStatus = (entry: CalendarEntry, action: 'complete' | 'scrub') => {
    setLocalStatus(prev => ({ ...prev, [entry.id]: action }))
    setArmedId(null)
    createLog({
      text: `[${action === 'complete' ? 'COMPLETE' : 'SCRUB'}] ${entry.type}: ${entry.text} (${formatEntryWhen(entry)})`,
      event: 'calendar_update',
      metadata: { ref: entry.id, action, date: entry.date, time: entry.time, entryType: entry.type, text: entry.text },
    }, { onSuccess: refetch })
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

  // ─── Render helpers ──────────────────────────────────────────────────────────
  const renderEntryRow = (entry: CalendarEntry, opts: { overdue?: boolean; dayView?: boolean } = {}) => {
    const armed = armedId === entry.id
    const isClosed = entry.status !== 'open'
    return (
      <div key={entry.id}>
        <div
          role="button"
          className={cn('flex justify-between gap-16 cursor-pointer', isClosed && 'text-acc/40 line-through')}
          onClick={() => !isClosed && setArmedId(armed ? null : entry.id)}
        >
          <span className="text-acc whitespace-nowrap">
            {opts.dayView
              ? (entry.time ? formatHHMM(entry.time) : 'All day')
              : formatEntryWhen(entry)}
          </span>
          <span className="text-acc text-right">
            {opts.overdue && <span className="text-acc/40 mr-8">Overdue</span>}
            {entry.text}
          </span>
        </div>
        {armed && (
          <div className="flex justify-end gap-16 text-acc/40">
            <span className="capitalize">{entry.type}</span>
            <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'complete')}>
              Done
            </button>
            <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'scrub')}>
              Scrub
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        {/* ── Alert banners ── */}
        {activeAlerts.map(alert => (
          <div
            key={alert.key}
            className={cn(
              'border border-acc px-8 py-4 mb-16',
              alert.precedence === 'FLASH' && 'animate-pulse'
            )}
          >
            <div className="flex justify-between gap-16 tabular-nums">
              <span className="tracking-widest">{alert.precedence}</span>
              <span className="text-acc/40">{formatDTG(alert.dueAt)}</span>
            </div>
            <div className="flex justify-between gap-16">
              <span>
                <span className="uppercase text-acc/40 mr-8">{alert.entry.type}</span>
                {alert.entry.text}
              </span>
              <span className="tabular-nums whitespace-nowrap">{alert.stage}</span>
            </div>
            <div className="flex justify-end gap-16 text-acc/40">
              <button className="hover:text-acc transition-opacity" onClick={() => setStatus(alert.entry, 'complete')}>
                Done
              </button>
              <button className="hover:text-acc transition-opacity" onClick={() => acknowledge(alert.key)}>
                Ack
              </button>
            </div>
          </div>
        ))}

        <div className="mb-16 flex items-center justify-between gap-16">
          <Button onClick={handleToggleCalendar}>Add date</Button>
          <span className="text-acc/40 tabular-nums whitespace-nowrap">{formatDTG(now)}</span>
        </div>

        {next && (
          <div className="flex justify-between gap-16 mb-16 tabular-nums">
            <span className="text-acc/40">Next · {next.text}</span>
            <span className="text-acc whitespace-nowrap">{formatCountdown(entryMoment(next) - now)}</span>
          </div>
        )}

        {isCalendarOpen && (
          <div className="mb-16">
            <div className="flex items-center gap-8 mb-8">
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setViewMonth(viewMonth.subtract(1, 'month'))}
              >
                {'<—'}
              </button>
              <span className="text-acc">{viewMonth.format('MMMM, YYYY')}</span>
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setViewMonth(viewMonth.add(1, 'month'))}
              >
                {'—>'}
              </button>
            </div>

            <div className="space-y-1">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex gap-0">
                  {week.map((d, di) => {
                    const key = d.format('YYYY-MM-DD')
                    const isToday = key === today
                    const isCurrentMonth = d.month() === viewMonth.month()
                    const isSelected = key === selectedDate
                    const hasEntry = datesWithEntries.has(key)

                    return (
                      <button
                        key={key}
                        onClick={() => handleDateClick(d)}
                        className={cn(
                          'py-0.5 px-0.5 transition-opacity whitespace-nowrap',
                          'min-w-[2.5em] text-left',
                          isToday && 'font-bold',
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && 'text-acc/40',
                          isToday && 'text-acc',
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80',
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                      </button>
                    )
                  })}

                  {wi === 0 && (
                    <div className="text-acc/30 flex items-center ml-4 whitespace-nowrap">
                      {selectedDate && !isAddingEntry && (
                        <button
                          className="text-acc/30 hover:text-acc/60 transition-opacity"
                          onClick={() => setIsAddingEntry(true)}
                        >
                          Note / Task / Call
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isAddingEntry && selectedDate && (
              <div className="mt-8">
                <div className="flex gap-8 mb-8">
                  {(['note', 'task', 'call'] as EntryType[]).map(t => (
                    <button
                      key={t}
                      onClick={() => setEntryType(t)}
                      className={cn(
                        'transition-opacity capitalize',
                        entryType === t ? 'text-acc' : 'text-acc/40 hover:text-acc/60'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-8 items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={e => { setEntryTime(e.target.value); setTimeError(false) }}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HHMM"
                    maxLength={5}
                    aria-label="Time (24h, optional)"
                    className={cn(
                      'bg-transparent border text-acc px-4 py-2 w-[5em] outline-none tabular-nums',
                      timeError ? 'border-acc' : 'border-acc/20 focus:border-acc/40'
                    )}
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                {timeError && <div className="text-acc/40 mt-4">Time: 24h HHMM, e.g. 1430</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8 space-y-1">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => renderEntryRow(e, { dayView: true }))}
              </div>
            )}
          </div>
        )}

        {(overdue.length > 0 || upcoming.length > 0) && (
          <div className="space-y-1">
            {overdue.map(e => renderEntryRow(e, { overdue: true }))}
            {upcoming.map(e => renderEntryRow(e))}
          </div>
        )}

        {overdue.length === 0 && upcoming.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}
      </div>
    </Block>
  )
}
