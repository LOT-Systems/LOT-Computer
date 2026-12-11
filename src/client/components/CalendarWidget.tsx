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
import { useCalendarLogs, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  alertLogText,
  alertedKeys,
  computeDueAlerts,
  countdown,
  dtg,
  getMonthWeeks,
  isValidTime,
  parseEntries,
  upcoming,
  type CalendarEntry,
  type DueAlert,
  type EntryType,
  type StatusPhase,
} from '#client/utils/calendar'
import { CalendarAlert } from './CalendarAlert'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const ENTRY_TYPES: EntryType[] = ['note', 'task', 'call']
const TICK_MS = 15_000
const CLAIM_PREFIX = 'lot:cal-alert:'
const CLAIM_TTL_MS = 10 * 60_000

/** Cross-tab claim so two open tabs never log the same alert twice. */
function claimAlert(key: string): boolean {
  try {
    const k = CLAIM_PREFIX + key
    const prev = Number(localStorage.getItem(k) || 0)
    if (prev && Date.now() - prev < CLAIM_TTL_MS) return false
    localStorage.setItem(k, String(Date.now()))
  } catch (_) {
    // Storage unavailable — fall back to in-memory + Log dedupe only.
  }
  return true
}

function systemNotify(a: DueAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    if (!document.hidden) return // the in-app banner already covers a visible tab
    new Notification(`${a.precedence} · CAL-ALRT · ${a.phase}`, {
      body: `${a.entry.type.toUpperCase()}: ${a.entry.text}${a.entry.time ? ` · ${a.entry.time}` : ''}`,
      tag: a.key,
    })
  } catch (_) {}
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: calLogs = [] } = useCalendarLogs()
  const { mutate: createLog } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => dayjs())
  const [alertQueue, setAlertQueue] = React.useState<DueAlert[]>([])
  const [notifyPerm, setNotifyPerm] = React.useState<string>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  )

  // Alerts fired this session but possibly not yet visible in the fetched Log.
  const firedRef = React.useRef<Set<string>>(new Set())

  const entries = React.useMemo(() => parseEntries(calLogs), [calLogs])
  const logged = React.useMemo(() => alertedKeys(calLogs), [calLogs])
  const upcomingEntries = React.useMemo(() => upcoming(entries, now), [entries, now])
  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate) : []),
    [entries, selectedDate]
  )
  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const today = now.format('YYYY-MM-DD')
  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const refreshLogs = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }, [queryClient])

  // ── Clock: tick every 15s, and immediately when the tab becomes visible again.
  React.useEffect(() => {
    const tick = () => setNow(dayjs())
    const id = setInterval(tick, TICK_MS)
    const onVisible = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  // ── Alert engine: fire every due alert exactly once, log it, raise the banner.
  React.useEffect(() => {
    const seen = new Set([...logged, ...firedRef.current])
    const due = computeDueAlerts(entries, seen, now)
    if (!due.length) return

    const raised: DueAlert[] = []
    for (const a of due) {
      firedRef.current.add(a.key)
      if (!claimAlert(a.key)) continue
      raised.push(a)
      createLog(
        {
          text: alertLogText(a, now),
          event: 'calendar_alert',
          metadata: {
            refId: a.entry.id,
            phase: a.phase,
            precedence: a.precedence,
            entryType: a.entry.type,
            date: a.entry.date,
            time: a.entry.time,
            text: a.entry.text,
            dtg: dtg(now),
          },
        },
        {
          onSuccess: refreshLogs,
          // Allow a retry on the next tick if the write failed.
          onError: () => {
            firedRef.current.delete(a.key)
            try { localStorage.removeItem(CLAIM_PREFIX + a.key) } catch (_) {}
          },
        }
      )
      systemNotify(a)
    }
    if (raised.length) {
      setAlertQueue(q => {
        const have = new Set(q.map(x => x.key))
        return [...q, ...raised.filter(x => !have.has(x.key))]
      })
    }
  }, [entries, logged, now])

  // Drop banners for entries that were closed (here or on another device).
  React.useEffect(() => {
    setAlertQueue(q => {
      const next = q.filter(a => entries.find(e => e.id === a.entry.id)?.status === 'open')
      return next.length === q.length ? q : next
    })
  }, [entries])

  const setStatus = (entry: CalendarEntry, phase: StatusPhase) => {
    createLog(
      {
        text: `[CAL] ${phase} · ${entry.type.toUpperCase()}: ${entry.text} · ${dtg(dayjs())}`,
        event: 'calendar_alert',
        metadata: {
          refId: entry.id,
          phase,
          entryType: entry.type,
          date: entry.date,
          time: entry.time,
          text: entry.text,
          dtg: dtg(dayjs()),
        },
      },
      { onSuccess: refreshLogs }
    )
    setAlertQueue(q => q.filter(a => a.entry.id !== entry.id))
    setActiveId(null)
  }

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text) return
    const time = isValidTime(entryTime) ? entryTime : null
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: { date: selectedDate, time, text, entryType },
      },
      {
        onSuccess: () => {
          refreshLogs()
          try { recordCalendarSignal(entryType, selectedDate!) } catch (_) {}
        },
      }
    )

    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  const requestNotify = () => {
    try {
      Notification.requestPermission().then(setNotifyPerm)
    } catch (_) {}
  }

  const openCount = entries.filter(e => e.status === 'open' && e.date >= today).length

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <CalendarAlert
        queue={alertQueue}
        onAck={key => setAlertQueue(q => q.filter(a => a.key !== key))}
        onDone={a => setStatus(a.entry, 'DONE')}
      />

      <div className="w-full">
        <div className="mb-16 flex items-center justify-between gap-16">
          <Button onClick={handleToggleCalendar}>
            {isCalendarOpen ? 'Close' : 'Add date'}
          </Button>
          <span className="text-acc/30 tabular-nums uppercase tracking-widest whitespace-nowrap">
            {dtg(now)}
            {openCount > 0 && ` · ${openCount} open`}
          </span>
        </div>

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
                  {ENTRY_TYPES.map(t => (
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
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={e => setEntryTime(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    aria-label="Time (optional)"
                    title="Time (optional) — timed entries alert at T-15 and T-0"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => (
                  <div
                    key={e.id}
                    className={cn('mb-1', e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through')}
                  >
                    {e.time && <span className="tabular-nums">{e.time} </span>}
                    {e.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const isActive = activeId === entry.id
              return (
                <div key={entry.id}>
                  <button
                    className="w-full flex justify-between gap-16 text-left"
                    onClick={() => setActiveId(isActive ? null : entry.id)}
                    aria-expanded={isActive}
                  >
                    <span className="text-acc whitespace-nowrap tabular-nums">
                      {dayjs(entry.date).format('ddd, MMM D')}
                      {entry.time && ` · ${entry.time}`}
                    </span>
                    <span className="text-acc text-right">{entry.text}</span>
                  </button>
                  {isActive && (
                    <div className="flex items-center gap-16 mt-4 mb-8 uppercase tracking-widest tabular-nums">
                      <span className="text-acc/40">
                        {countdown(entry, now)} · {entry.type}
                      </span>
                      <button
                        className="text-acc/60 hover:text-acc transition-opacity"
                        onClick={() => setStatus(entry, 'DONE')}
                      >
                        Done
                      </button>
                      <button
                        className="text-acc/40 hover:text-acc transition-opacity"
                        onClick={() => setStatus(entry, 'SCRUB')}
                      >
                        Scrub
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        {notifyPerm === 'default' && upcomingEntries.some(e => e.time) && (
          <button
            className="mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
            onClick={requestNotify}
          >
            Enable system alerts
          </button>
        )}
      </div>
    </Block>
  )
}
