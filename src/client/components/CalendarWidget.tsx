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
import { useCalendar, useCreateCalendarEntry, useSetCalendarStatus } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  CalendarEntry,
  CalendarEntryType,
  CALENDAR_ENTRY_TYPES,
  CALENDAR_MAX_TEXT,
  countdown,
  entryDate,
  isUpcoming,
  milTime,
  normalizeCalendarTime,
  sortEntries,
} from '#shared/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UPCOMING_LIMIT = 10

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

function notificationState(): 'granted' | 'denied' | 'default' | 'unsupported' {
  try {
    if (typeof Notification === 'undefined') return 'unsupported'
    return Notification.permission
  } catch {
    return 'unsupported'
  }
}

/** Re-renders every `ms` while the tab is visible. */
function useNow(ms: number): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const tick = () => { if (!document.hidden) setNow(Date.now()) }
    const id = setInterval(tick, ms)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [ms])
  return now
}

/** Self-ticking T-minus readout; isolates the 1s re-render to one span. */
function Countdown({ target }: { target: number }) {
  const now = useNow(1000)
  return <>{countdown(target, now)}</>
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: rawEntries, isLoading, isError } = useCalendar()
  const { mutate: createEntry, isLoading: isSaving } = useCreateCalendarEntry()
  const { mutate: setStatus } = useSetCalendarStatus()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<CalendarEntryType>('note')
  const [formError, setFormError] = React.useState<string | null>(null)
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [notif, setNotif] = React.useState(notificationState)

  const entries = React.useMemo<CalendarEntry[]>(
    () => (rawEntries || []).filter(e => e.status !== 'cancelled').slice().sort(sortEntries),
    [rawEntries]
  )

  const now = useNow(30_000)
  const nextTimed = React.useMemo(
    () => entries.find(e => e.status === 'open' && e.time && entryDate(e.date, e.time).getTime() > now) || null,
    [entries, now]
  )
  const nextTarget = nextTimed ? entryDate(nextTimed.date, nextTimed.time).getTime() : null

  const upcomingEntries = React.useMemo(
    () => entries.filter(e => isUpcoming(e, now)),
    [entries, now]
  )

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate)
  }, [entries, selectedDate])

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => { if (e.status === 'open') set.add(e.date) })
    return set
  }, [entries])

  const today = dayjs(now).format('YYYY-MM-DD')
  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const refresh = () => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setFormError(null)
    if (selectedDate === key) {
      setSelectedDate(null)
      setIsAddingEntry(false)
    } else {
      setSelectedDate(key)
    }
  }

  const handleAddEntry = () => {
    if (!selectedDate || isSaving) return
    const text = entryText.trim()
    if (!text) return
    const time = normalizeCalendarTime(entryTime)
    if (time === undefined) {
      setFormError('Time: use HHMM, e.g. 0930')
      return
    }
    setFormError(null)
    const date = selectedDate
    createEntry(
      { date, time, text: text.slice(0, CALENDAR_MAX_TEXT), entryType },
      {
        onSuccess: () => {
          refresh()
          try { recordCalendarSignal(entryType, date) } catch (_) {}
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
        },
        onError: () => setFormError('Not saved. Retry.'),
      }
    )
  }

  const handleStatus = (id: string, status: 'done' | 'cancelled' | 'open') => {
    setFocusedId(null)
    setStatus({ id, status }, { onSuccess: refresh })
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      setViewMonth(dayjs())
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  const requestAlerts = async () => {
    try {
      const res = await Notification.requestPermission()
      setNotif(res)
    } catch {}
  }

  const renderRow = (entry: CalendarEntry, showDate: boolean) => {
    const isFocused = focusedId === entry.id
    const isDone = entry.status === 'done'
    const target = entryDate(entry.date, entry.time).getTime()
    const showCountdown = !isDone && entry.time && entry.date === today
    return (
      <div key={entry.id}>
        <div
          className={cn('flex justify-between gap-16 cursor-pointer', isDone && 'opacity-40 line-through')}
          onClick={() => setFocusedId(isFocused ? null : entry.id)}
        >
          <span className="text-acc whitespace-nowrap tabular-nums">
            {showDate && dayjs(entry.date).format('dddd, MMMM D, YYYY')}
            {showDate && entry.time && ' '}
            {entry.time && milTime(entry.time)}
            {!showDate && !entry.time && <span className="text-acc/40">All day</span>}
          </span>
          <span className="text-acc text-right">
            {entry.entryType !== 'note' && (
              <span className="text-acc/40 capitalize">{entry.entryType}: </span>
            )}
            {entry.text}
            {showCountdown && (
              <span className="text-acc/40 tabular-nums"> <Countdown target={target} /></span>
            )}
          </span>
        </div>
        {isFocused && (
          <div className="flex justify-end gap-16 text-acc/40 mt-4 mb-4">
            {isDone ? (
              <button className="hover:text-acc" onClick={() => handleStatus(entry.id, 'open')}>
                Reopen
              </button>
            ) : (
              <button className="hover:text-acc" onClick={() => handleStatus(entry.id, 'done')}>
                Done
              </button>
            )}
            <button className="hover:text-acc" onClick={() => handleStatus(entry.id, 'cancelled')}>
              Remove
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center justify-between gap-16">
          <Button onClick={handleToggleCalendar}>
            Add date
          </Button>
          {nextTimed && nextTarget !== null && nextTarget - now < 24 * 3600_000 && (
            <span className="text-acc/40 tabular-nums whitespace-nowrap">
              <Countdown target={nextTarget} />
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
              <span className="text-acc">
                {viewMonth.format('MMMM, YYYY')}
              </span>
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
                        {hasEntry && <span className="text-acc/60">·</span>}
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
                  {CALENDAR_ENTRY_TYPES.map(t => (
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
                    onChange={e => setEntryTime(e.target.value.slice(0, 5))}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HHMM"
                    aria-label="Time (optional, 24h)"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[4.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <input
                    type="text"
                    value={entryText}
                    maxLength={CALENDAR_MAX_TEXT}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving}>
                    {isSaving ? '...' : 'Add'}
                  </Button>
                </div>
                {formError && <div className="text-acc/60 mt-4">{formError}</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map(e => renderRow(e, false))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.slice(0, UPCOMING_LIMIT).map(e => renderRow(e, true))}
            {upcomingEntries.length > UPCOMING_LIMIT && (
              <div className="text-acc/40">+{upcomingEntries.length - UPCOMING_LIMIT} more</div>
            )}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">
            {isLoading ? 'Loading...' : isError ? 'Calendar offline. Retrying.' : 'No upcoming dates.'}
          </div>
        )}

        {upcomingEntries.length > 0 && notif === 'default' && (
          <div className="mt-8">
            <button className="text-acc/30 hover:text-acc/60" onClick={requestAlerts}>
              Enable background alerts
            </button>
          </div>
        )}
      </div>
    </Block>
  )
}
