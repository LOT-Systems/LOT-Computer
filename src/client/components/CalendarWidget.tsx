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
import { useCalendar, useCreateLog, useLogs } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  type CalendarAlert,
  type CalendarEntry,
  type EntryStatus,
  type EntryType,
  TYPE_CODE,
  alertLine,
  buildEntries,
  dueAlerts,
  entryEpoch,
  firedAlertKeys,
  formatCountdown,
  formatDTG,
  nextEntry,
  parseTimeInput,
  upcomingEntries,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const FIRED_KEY = 'lot:calendar:fired'
const ARMED_KEY = 'lot:calendar:armed'

function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs().year(year).month(month).startOf('month')
  const last = dayjs().year(year).month(month).endOf('month')

  const isoDay = first.day() === 0 ? 6 : first.day() - 1
  const start = first.subtract(isoDay, 'day')

  const weeks: Dayjs[][] = []
  let current = start

  while (current.isBefore(last) || current.isSame(last, 'day') || weeks.length < 5) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) {
      week.push(current)
      current = current.add(1, 'day')
    }
    weeks.push(week)
    if (weeks.length >= 6) break
  }

  return weeks
}

// ── Local persistence (best effort — never required for correctness) ─────────
function readLocalFired(): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}
function writeLocalFired(keys: Set<string>) {
  try {
    localStorage.setItem(FIRED_KEY, JSON.stringify(Array.from(keys).slice(-300)))
  } catch {}
}
function readArmed(): boolean {
  try {
    return localStorage.getItem(ARMED_KEY) === '1'
  } catch {
    return false
  }
}

// ── Alert tone — two short square-wave pips, like a field radio ─────────────
function playAlertTone() {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const pip = (start: number, freq: number) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start)
      gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + 0.12)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + start)
      osc.stop(ctx.currentTime + start + 0.14)
    }
    pip(0, 880)
    pip(0.18, 880)
    pip(0.36, 1320)
    setTimeout(() => ctx.close?.(), 1000)
  } catch {}
}

function systemNotify(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    new Notification(`LOT // ${alert.stage} // ${TYPE_CODE[alert.entry.type]}`, {
      body: `${alert.entry.text}\n${alert.entry.time ?? 'ALL DAY'} · ${formatDTG(entryEpoch(alert.entry.date, alert.entry.time))}`,
      tag: alert.key,
    })
  } catch {}
}

function formatWhen(e: CalendarEntry): string {
  const d = dayjs(e.date).format('ddd, MMM D')
  return e.time ? `${d} · ${e.time}` : d
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { data: calendarLogs, isError: calendarError } = useCalendar()
  const { mutate: createLog } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [formError, setFormError] = React.useState<string | null>(null)
  const [activeEntryId, setActiveEntryId] = React.useState<string | null>(null)
  const [activeAlerts, setActiveAlerts] = React.useState<CalendarAlert[]>([])
  const [armed, setArmed] = React.useState(readArmed)
  const [now, setNow] = React.useState(() => Date.now())

  // Locally pending records (optimistic) until the server ledger catches up
  const [pendingStatus, setPendingStatus] = React.useState<Record<string, EntryStatus>>({})
  const sessionFired = React.useRef<Set<string>>(new Set())

  // Source of truth: the dedicated /api/calendar ledger. Fallback: /api/logs window.
  const ledger = React.useMemo(() => {
    if (calendarLogs && !calendarError) return calendarLogs
    return logs.filter(l => l.event?.startsWith('calendar_'))
  }, [calendarLogs, calendarError, logs])

  const entries = React.useMemo<CalendarEntry[]>(() => {
    return buildEntries(ledger as any).map(e =>
      pendingStatus[e.id] ? { ...e, status: pendingStatus[e.id] } : e
    )
  }, [ledger, pendingStatus])

  const serverFired = React.useMemo(() => firedAlertKeys(ledger as any), [ledger])

  // ── Clock: 1s tick drives countdown + alert scan ──────────────────────────
  React.useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, 1000)
    const onVis = () => document.visibilityState === 'visible' && tick()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const refreshLedger = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.refetchQueries(['/api/logs'])
  }, [queryClient])

  // ── Alert scan ───────────────────────────────────────────────────────────
  React.useEffect(() => {
    if (calendarLogs === undefined && !calendarError) return // wait for ledger before firing
    const localFired = readLocalFired()
    const fired = new Set<string>([...serverFired, ...localFired, ...sessionFired.current])
    const due = dueAlerts(entries, now, fired)
    if (!due.length) return

    for (const a of due) {
      sessionFired.current.add(a.key)
      localFired.add(a.key)
    }
    writeLocalFired(localFired)
    setActiveAlerts(prev => [...prev.filter(p => !due.some(d => d.key === p.key)), ...due])

    if (armed) {
      playAlertTone()
      due.forEach(systemNotify)
    }

    due.forEach(a => {
      createLog(
        {
          text: alertLine(a),
          event: 'calendar_alert',
          metadata: {
            entryId: a.entryId,
            stage: a.stage,
            date: a.entry.date,
            time: a.entry.time,
            text: a.entry.text,
            entryType: a.entry.type,
            dtg: formatDTG(entryEpoch(a.entry.date, a.entry.time)),
          },
        },
        { onSuccess: refreshLedger }
      )
    })
  }, [now, entries, serverFired, armed, calendarLogs, calendarError, createLog, refreshLedger])

  const upcoming = React.useMemo(() => upcomingEntries(entries, now, 10), [entries, now])
  const next = React.useMemo(() => nextEntry(entries, now), [entries, now])

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate)
  }, [entries, selectedDate])

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const today = dayjs(now).format('YYYY-MM-DD')
  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    setFormError(null)
  }

  const resetForm = () => {
    setEntryText('')
    setEntryTime('')
    setFormError(null)
    setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    if (!selectedDate || !entryText.trim()) return
    let time: string | null = null
    if (entryTime.trim()) {
      time = parseTimeInput(entryTime)
      if (!time) {
        setFormError('Time format: HH:MM')
        return
      }
    }

    const text = entryText.trim().slice(0, 500)
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: { date, time, text, entryType },
      },
      {
        onSuccess: () => {
          refreshLedger()
          try { recordCalendarSignal(entryType, date) } catch (_) {}
        },
        onError: () => setFormError('Not saved. Retry.'),
      }
    )

    resetForm()
  }

  const setStatus = (entry: CalendarEntry, status: EntryStatus) => {
    setPendingStatus(p => ({ ...p, [entry.id]: status }))
    setActiveEntryId(null)
    setActiveAlerts(prev => prev.filter(a => a.entryId !== entry.id))
    const label = status === 'done' ? 'DONE' : status === 'cancelled' ? 'CANCELLED' : 'REOPENED'
    createLog(
      {
        text: `[${label}] ${TYPE_CODE[entry.type]}: ${entry.text} (${formatWhen(entry)})`,
        event: 'calendar_status',
        metadata: { entryId: entry.id, status, date: entry.date, time: entry.time, text: entry.text, entryType: entry.type },
      },
      {
        onSuccess: refreshLedger,
        onError: () =>
          setPendingStatus(p => {
            const { [entry.id]: _, ...rest } = p
            return rest
          }),
      }
    )
  }

  const acknowledge = (key: string) => setActiveAlerts(prev => prev.filter(a => a.key !== key))

  const toggleArmed = async () => {
    const nextArmed = !armed
    if (nextArmed && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission() } catch {}
    }
    setArmed(nextArmed)
    try { localStorage.setItem(ARMED_KEY, nextArmed ? '1' : '0') } catch {}
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        {/* ── Active alerts ─────────────────────────────────────────── */}
        {activeAlerts.length > 0 && (
          <div className="mb-16 space-y-8" role="alert" aria-live="assertive">
            {activeAlerts.map(a => (
              <div key={a.key} className="border border-acc/60 px-8 py-8">
                <div className="flex justify-between gap-8 uppercase tracking-widest text-acc/60 tabular-nums">
                  <span className="flex items-center gap-4">
                    <span className="inline-block w-[0.5em] h-[0.5em] bg-acc animate-pulse" />
                    Alert · {a.stage}
                  </span>
                  <span>{formatDTG(entryEpoch(a.entry.date, a.entry.time))}</span>
                </div>
                <div className="flex justify-between gap-8 mt-4">
                  <span className="text-acc">
                    {TYPE_CODE[a.entry.type]} — {a.entry.text}
                  </span>
                  <span className="text-acc tabular-nums whitespace-nowrap">
                    {a.entry.time ? formatCountdown(entryEpoch(a.entry.date, a.entry.time), now) : 'ALL DAY'}
                  </span>
                </div>
                <div className="flex gap-16 mt-8 uppercase tracking-widest">
                  <button className="text-acc/60 hover:text-acc" onClick={() => acknowledge(a.key)}>
                    Ack
                  </button>
                  <button className="text-acc/40 hover:text-acc" onClick={() => setStatus(a.entry, 'done')}>
                    Done
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mb-16 flex items-center gap-16">
          <Button onClick={handleToggleCalendar}>Add date</Button>
          <button
            className={cn('uppercase tracking-widest transition-opacity', armed ? 'text-acc' : 'text-acc/30 hover:text-acc/60')}
            onClick={toggleArmed}
            title="Sound + system notifications for calendar alerts"
          >
            {armed ? 'Alerts armed' : 'Alerts off'}
          </button>
        </div>

        {/* ── Next event countdown ─────────────────────────────────── */}
        {next && (
          <div className="mb-16 flex justify-between gap-16 tabular-nums">
            <span className="text-acc/40 uppercase tracking-widest">Next</span>
            <span className="text-acc text-right">
              {next.time ? formatCountdown(entryEpoch(next.date, next.time), now) : next.date === today ? 'TODAY' : formatCountdown(entryEpoch(next.date, null), now)}
              {' · '}
              {TYPE_CODE[next.type]} {next.text}
            </span>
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80'
                        )}
                      >
                        {DAY_LETTERS[di]}
                        {d.date()}
                        {hasEntry && <span className="text-acc">·</span>}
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
                    value={entryTime}
                    onChange={e => { setEntryTime(e.target.value); setFormError(null) }}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') resetForm()
                    }}
                    placeholder="HH:MM"
                    inputMode="numeric"
                    maxLength={5}
                    aria-label="Time (optional)"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') resetForm()
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={500}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                {formError && <div className="text-acc/60 mt-4 uppercase tracking-widest">{formError}</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => (
                  <div
                    key={e.id}
                    className={cn('mb-1 flex gap-8', e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through')}
                  >
                    <span className="tabular-nums w-[3.5em] shrink-0">{e.time ?? '—'}</span>
                    <span>{e.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Upcoming ─────────────────────────────────────────────── */}
        {upcoming.length > 0 && (
          <div className="space-y-1">
            {upcoming.map(entry => (
              <div key={entry.id}>
                <button
                  className="w-full flex justify-between gap-16 text-left"
                  onClick={() => setActiveEntryId(activeEntryId === entry.id ? null : entry.id)}
                >
                  <span className="text-acc whitespace-nowrap tabular-nums">{formatWhen(entry)}</span>
                  <span className="text-acc text-right">{entry.text}</span>
                </button>
                {activeEntryId === entry.id && (
                  <div className="flex justify-end gap-16 mt-1 mb-4 uppercase tracking-widest">
                    <span className="text-acc/30 tabular-nums mr-auto">
                      {TYPE_CODE[entry.type]} · {formatDTG(entryEpoch(entry.date, entry.time))}
                    </span>
                    <button className="text-acc/60 hover:text-acc" onClick={() => setStatus(entry, 'done')}>
                      Done
                    </button>
                    <button className="text-acc/40 hover:text-acc" onClick={() => setStatus(entry, 'cancelled')}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {upcoming.length === 0 && !isCalendarOpen && <div className="text-acc/40">No upcoming dates.</div>}
      </div>
    </Block>
  )
}
