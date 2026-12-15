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
  ENTRY_TYPES,
  buildEntries,
  entryEpoch,
  formatTMinus,
  milTime,
  newEntryId,
  overdue,
  parseTime,
  upcoming,
  type CalendarEntry,
  type EntryType,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getMonthWeeks(year: number, month: number): Dayjs[][] {
  // Build from an explicit first-of-month so month overflow (e.g. on the 31st)
  // can never shift the grid.
  const first = dayjs(`${year}-${String(month + 1).padStart(2, '0')}-01`)
  const last = first.endOf('month')
  const isoDay = first.day() === 0 ? 6 : first.day() - 1
  let current = first.subtract(isoDay, 'day')

  const weeks: Dayjs[][] = []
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

function entryWhen(e: CalendarEntry): string {
  return `${dayjs(e.date).format('dddd, MMMM D, YYYY')}${e.time ? ` · ${milTime(e.time)}` : ''}`
}

function notificationState(): NotificationPermission | 'unsupported' {
  try {
    return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  } catch {
    return 'unsupported'
  }
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [timeError, setTimeError] = React.useState(false)
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<Record<string, 'done' | 'cancelled'>>({})
  const [notifyPerm, setNotifyPerm] = React.useState(notificationState)
  const [now, setNow] = React.useState(() => Date.now())

  const entries = React.useMemo(() => {
    // Optimistic resolution so Done/Cancel react instantly.
    return buildEntries(logs).map((e) => (pending[e.id] ? { ...e, status: pending[e.id] } : e))
  }, [logs, pending])

  const upcomingEntries = React.useMemo(() => upcoming(entries, now, 10), [entries, now])
  const overdueEntries = React.useMemo(() => overdue(entries, now), [entries, now])
  const next = React.useMemo(
    () => upcomingEntries.find((e) => e.time && entryEpoch(e.date, e.time) > now) || null,
    [upcomingEntries, now]
  )

  // Clock: 1s while the next timed event is within the hour, else 30s.
  const nextDelta = next ? entryEpoch(next.date, next.time) - now : Infinity
  const tickMs = nextDelta <= 3_600_000 ? 1_000 : 30_000
  React.useEffect(() => {
    const i = window.setInterval(() => setNow(Date.now()), tickMs)
    return () => window.clearInterval(i)
  }, [tickMs])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const today = dayjs(now).format('YYYY-MM-DD')
  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const refresh = React.useCallback(() => queryClient.invalidateQueries(['/api/logs']), [queryClient])

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    if (selectedDate === key) setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    if (!selectedDate || !entryText.trim()) return
    const time = parseTime(entryTime)
    if (time === undefined) {
      setTimeError(true)
      return
    }
    const id = newEntryId()
    const text = entryText.trim()
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${milTime(time)}` : ''})`,
        event: 'calendar_entry',
        metadata: { id, date, time, text, entryType, v: 2 },
      },
      {
        onSuccess: () => {
          refresh()
          try { recordCalendarSignal(entryType, date) } catch (_) {}
        },
      }
    )

    setEntryText('')
    setEntryTime('')
    setTimeError(false)
    setIsAddingEntry(false)
  }

  const resolve = (e: CalendarEntry, status: 'done' | 'cancelled') => {
    setPending((p) => ({ ...p, [e.id]: status }))
    setFocusedId(null)
    createLog(
      {
        text: `[SCHEDULE] ${status === 'done' ? 'DONE' : 'CANCELLED'} · ${e.type}: ${e.text} (${e.date}${e.time ? ' ' + milTime(e.time) : ''})`,
        event: 'calendar_status',
        metadata: { entryId: e.id, status, date: e.date, time: e.time, text: e.text, entryType: e.type },
      },
      {
        onSuccess: refresh,
        onError: () =>
          setPending((p) => {
            const { [e.id]: _, ...rest } = p
            return rest
          }),
      }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  const armDesktopAlerts = () => {
    try {
      Notification.requestPermission().then((p) => setNotifyPerm(p)).catch(() => {})
    } catch {}
  }

  const renderActions = (e: CalendarEntry) =>
    focusedId === e.id && e.status === 'open' ? (
      <div className="flex gap-16 text-acc/40">
        {e.type !== 'note' && (
          <button className="hover:text-acc transition-opacity" onClick={() => resolve(e, 'done')}>
            Done
          </button>
        )}
        <button className="hover:text-acc transition-opacity" onClick={() => resolve(e, 'cancelled')}>
          Cancel
        </button>
      </div>
    ) : null

  const toggleFocus = (id: string) => setFocusedId(focusedId === id ? null : id)

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex flex-wrap items-baseline justify-between gap-x-16 gap-y-8">
          <Button onClick={handleToggleCalendar}>Add date</Button>
          {next && (
            <span className="text-acc/60 tabular-nums whitespace-nowrap" title={next.text}>
              NEXT {milTime(next.time)} · {formatTMinus(nextDelta)}
            </span>
          )}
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/60'
                        )}
                      >
                        {DAY_LETTERS[di]}
                        {d.date()}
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
                  {ENTRY_TYPES.map((t) => (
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
                    onChange={(e) => {
                      setEntryTime(e.target.value)
                      setTimeError(false)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder="HHMM"
                    aria-label="Time (optional, 24h)"
                    maxLength={5}
                    className={cn(
                      'bg-transparent border text-acc px-4 py-2 w-[5em] outline-none tabular-nums',
                      timeError ? 'border-acc' : 'border-acc/20 focus:border-acc/40'
                    )}
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder={`Add ${entryType}...`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                {timeError && <div className="text-acc/60 mt-4">Time must be 24h HHMM, e.g. 0930 or 1430.</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map((e) => (
                  <div key={e.id} className="mb-1">
                    <button
                      className={cn(
                        'text-left w-full flex gap-8',
                        e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through'
                      )}
                      onClick={() => toggleFocus(e.id)}
                    >
                      <span className="tabular-nums opacity-60 whitespace-nowrap">{milTime(e.time)}</span>
                      <span className="opacity-40 capitalize">{e.type}</span>
                      <span className="break-words">{e.text}</span>
                    </button>
                    {renderActions(e)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {overdueEntries.length > 0 && (
          <div className="space-y-1 mb-8">
            {overdueEntries.map((e) => (
              <div key={e.id} className="mb-8 sm:mb-0">
                <button className="flex flex-col sm:flex-row sm:justify-between sm:gap-16 w-full text-left" onClick={() => toggleFocus(e.id)}>
                  <span className="text-acc/60 whitespace-nowrap tabular-nums">
                    OVERDUE · {dayjs(e.date).format('MMM D')}
                    {e.time ? ` ${milTime(e.time)}` : ''}
                  </span>
                  <span className="text-acc/60 sm:text-right break-words">{e.text}</span>
                </button>
                {renderActions(e)}
              </div>
            ))}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1 sm:space-y-1">
            {upcomingEntries.map((e) => (
              <div key={e.id} className="mb-8 sm:mb-0">
                <button className="flex flex-col sm:flex-row sm:justify-between sm:gap-16 w-full text-left" onClick={() => toggleFocus(e.id)}>
                  <span className="text-acc sm:whitespace-nowrap tabular-nums">{entryWhen(e)}</span>
                  <span className="text-acc sm:text-right break-words">{e.text}</span>
                </button>
                {renderActions(e)}
              </div>
            ))}
          </div>
        )}

        {upcomingEntries.length === 0 && overdueEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        {notifyPerm === 'default' && upcomingEntries.some((e) => e.time) && (
          <button className="mt-8 text-acc/30 hover:text-acc/60 transition-opacity" onClick={armDesktopAlerts}>
            Arm desktop alerts
          </button>
        )}
      </div>
    </Block>
  )
}
