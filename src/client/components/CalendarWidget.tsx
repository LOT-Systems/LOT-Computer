/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { Block, Button } from '#client/components/ui'
import { formatEntryTime, useCalendar } from '#client/hooks/useCalendar'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  CALENDAR_ENTRY_TYPES,
  MAX_CALENDAR_TEXT_LENGTH,
  compareEntries,
  dueAt,
  formatDuration,
  formatMissionClock,
  isPassed,
  type CalendarAction,
  type CalendarEntry,
  type CalendarEntryType,
} from '#shared/utils/calendar'

const MAX_UPCOMING = 10

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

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

export function CalendarWidget() {
  const { entries, isError, create, act } = useCalendar()
  const is12h = useStore(stores.isTimeFormat12h)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<CalendarEntryType>('note')
  const [openEntryId, setOpenEntryId] = React.useState<string | null>(null)
  const [isBusy, setIsBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const tracking = entries.find((e) => e.startedAt) || null

  // Keeps the countdown, the running clock and "today" current past midnight
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const interval = setInterval(tick, tracking ? 1000 : 10 * 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [!!tracking])
  const today = dayjs(now).format('YYYY-MM-DD')

  const upcomingEntries = React.useMemo(
    () =>
      entries
        .filter((e) => e.date >= today)
        .sort(compareEntries)
        .slice(0, MAX_UPCOMING),
    [entries, today]
  )
  const nextTimed = upcomingEntries.find((e) => e.time && !isPassed(e, today, now))

  const entriesOnDate = React.useMemo(
    () => entries.filter((e) => e.date === selectedDate).sort(compareEntries),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(
    () => new Set(entries.map((e) => e.date)),
    [entries]
  )

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    if (selectedDate === key) {
      setSelectedDate(null)
    } else {
      setSelectedDate(key)
    }
  }

  const run = async (operation: () => Promise<void>, failure: string) => {
    if (isBusy) return
    setIsBusy(true)
    setError(null)
    try {
      await operation()
    } catch {
      setError(failure)
    } finally {
      setIsBusy(false)
    }
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text) return
    // Browsers only show the permission prompt from a direct user action
    if (entryTime && 'Notification' in window && Notification.permission === 'default') {
      Promise.resolve(Notification.requestPermission()).catch(() => {})
    }
    run(async () => {
      await create({ date: selectedDate, time: entryTime || null, text, entryType })
      // Cleared only once saved, so a failed save never loses what was typed
      setEntryText('')
      setEntryTime('')
      setIsAddingEntry(false)
      try { recordCalendarSignal(entryType, selectedDate) } catch (_) {}
    }, 'Not saved. Try again.')
  }

  const handleAction = (entry: CalendarEntry, action: CalendarAction) =>
    run(async () => {
      await act(entry.id, action)
      setOpenEntryId(null)
    }, 'No link. Try again.')

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      setViewMonth(dayjs())
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16">
          <Button onClick={handleToggleCalendar}>
            Add date
          </Button>
        </div>

        {isCalendarOpen && (
          // Below tablet the month needs the label column's width to fit
          <div className="mb-16 -ml-[146px] phone:-ml-[190px] tablet:ml-0">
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/60',
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                      </button>
                    )
                  })}

                  {wi === 0 && (
                    <div className="hidden tablet:flex text-acc/30 items-center ml-4 whitespace-nowrap">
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

            {selectedDate && !isAddingEntry && (
              <button
                className="tablet:hidden mt-8 text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setIsAddingEntry(true)}
              >
                Note / Task / Call
              </button>
            )}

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
                <div className="flex flex-wrap gap-8 items-center">
                  <input
                    type="time"
                    value={entryTime}
                    onChange={e => setEntryTime(e.target.value)}
                    aria-label="Time (optional)"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 outline-none focus:border-acc/40"
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    maxLength={MAX_CALENDAR_TEXT_LENGTH}
                    placeholder={`Add ${entryType}...`}
                    className="min-w-0 bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry} disabled={isBusy}>Add</Button>
                </div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map((e) => (
                  <div key={e.id} className="text-acc/80 mb-1">
                    {e.time && <span className="tabular-nums">{formatEntryTime(e.time, is12h)} — </span>}
                    {e.text}
                    {e.trackedSec > 0 && (
                      <span className="text-acc/40 tabular-nums"> {formatDuration(e.trackedSec)}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tracking && (
          <div className="flex justify-between gap-16 mb-8">
            <span className="tabular-nums whitespace-nowrap">
              REC {formatDuration((now - Date.parse(tracking.startedAt!)) / 1000)}
            </span>
            <span className="text-right">
              {tracking.text}{' '}
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => handleAction(tracking, 'stop')}
                disabled={isBusy}
              >
                Stop
              </button>
            </span>
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map((entry) => (
              <div key={entry.id}>
                <button
                  className={cn(
                    'flex justify-between gap-16 w-full text-left',
                    isPassed(entry, today, now) ? 'text-acc/40' : 'text-acc'
                  )}
                  aria-expanded={openEntryId === entry.id}
                  onClick={() => setOpenEntryId(openEntryId === entry.id ? null : entry.id)}
                >
                  <span className="tabular-nums">
                    {dayjs(entry.date).format('dddd, MMMM D, YYYY')}
                    {entry.time && `, ${formatEntryTime(entry.time, is12h)}`}
                  </span>
                  <span className="text-right">{entry.text}</span>
                </button>
                {entry === nextTimed && (
                  <div className="text-acc/40 tabular-nums">
                    {formatMissionClock(now - dueAt(entry)).replace(/(:\d\d):\d\d$/, '$1')}
                  </div>
                )}
                {openEntryId === entry.id && entry !== tracking && (
                  <div className="flex gap-16 text-acc/40">
                    {!tracking && (
                      <button
                        className="hover:text-acc transition-opacity"
                        onClick={() => handleAction(entry, 'start')}
                        disabled={isBusy}
                      >
                        Start
                      </button>
                    )}
                    <button
                      className="hover:text-acc transition-opacity"
                      onClick={() => handleAction(entry, 'cancel')}
                      disabled={isBusy}
                    >
                      Cancel
                    </button>
                    {entry.trackedSec > 0 && (
                      <span className="tabular-nums">{formatDuration(entry.trackedSec)}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {(error || isError) && (
          <div className="text-acc/40 mt-8" role="status">
            {error || 'Calendar offline.'}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && !isError && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}
      </div>
    </Block>
  )
}
