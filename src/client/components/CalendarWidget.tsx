/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { Block, Button } from '#client/components/ui'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import { useCalendar } from '#client/utils/calendar'
import {
  calendarEntryTimestamp,
  formatCountdown,
  parseCalendarTime,
  upcomingEntries as selectUpcoming,
  type CalendarEntry,
  type CalendarEntryType,
} from '#shared/utils/calendar'

type EntryType = CalendarEntryType

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs().year(year).month(month).startOf('month')
  const last = dayjs().year(year).month(month).endOf('month')

  let isoDay = first.day() === 0 ? 6 : first.day() - 1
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
  const { entries, addEntry, setStatus, isError } = useCalendar()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [isSaving, setIsSaving] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())

  const today = dayjs(now).format('YYYY-MM-DD')

  const upcomingEntries = React.useMemo(
    () => selectUpcoming(entries, today).slice(0, 10),
    [entries, today]
  )

  // Next armed (timed, not yet due) entry drives the live countdown
  const nextTimed = React.useMemo(() => {
    return upcomingEntries.find(e => e.time && calendarEntryTimestamp(e.date, e.time) > now) || null
  }, [upcomingEntries, now])
  const nextDelta = nextTimed ? calendarEntryTimestamp(nextTimed.date, nextTimed.time) - now : null

  React.useEffect(() => {
    // 1s resolution inside the final hour, 30s otherwise
    const ms = nextDelta !== null && nextDelta < 60 * 60 * 1000 ? 1000 : 30 * 1000
    const id = setInterval(() => {
      if (!document.hidden) setNow(Date.now())
    }, ms)
    return () => clearInterval(id)
  }, [nextDelta !== null && nextDelta < 60 * 60 * 1000])

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate)
  }, [entries, selectedDate])

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => { if (e.status === 'active') set.add(e.date) })
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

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
    if (!selectedDate || !entryText.trim() || isSaving) return

    let time: string | null = null
    if (entryTime.trim()) {
      time = parseCalendarTime(entryTime)
      if (!time) {
        setFormError('Time format: HH:MM')
        return
      }
    }

    // Timed tasks/calls raise alerts — ask for system notifications on this gesture
    if (time && entryType !== 'note') {
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {})
        }
      } catch (_) {}
    }

    const date = selectedDate
    const type = entryType
    setIsSaving(true)
    setFormError(null)
    addEntry(
      { date, time, text: entryText.trim(), type },
      {
        onSuccess: () => {
          setIsSaving(false)
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
          try { recordCalendarSignal(type, date) } catch (_) {}
        },
        onError: () => {
          setIsSaving(false)
          setFormError('Not saved. Retry.')
        },
      }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      setViewMonth(dayjs())
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  const renderControls = (entry: CalendarEntry) => (
    <div className="flex gap-16 justify-end text-acc/40 mt-4">
      {entry.status === 'active' ? (
        <>
          {entry.type !== 'note' && (
            <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'done')}>
              Done
            </button>
          )}
          <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'cancelled')}>
            Remove
          </button>
        </>
      ) : (
        <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'active')}>
          Restore
        </button>
      )}
    </div>
  )

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16">
          <Button onClick={handleToggleCalendar}>
            Add date
          </Button>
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/60',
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
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={e => setEntryTime(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HH:MM"
                    aria-label="Time (optional)"
                    maxLength={5}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[4.5em] tabular-nums outline-none focus:border-acc/40"
                  />
                  <Button onClick={handleAddEntry}>{isSaving ? '...' : 'Add'}</Button>
                </div>
                {formError && <div className="text-acc/60 mt-4">{formError}</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map(e => (
                  <div key={e.id} className="mb-1">
                    <button
                      className={cn(
                        'w-full text-left flex justify-between gap-16 transition-opacity',
                        e.status === 'active' ? 'text-acc/80' : 'text-acc/30 line-through'
                      )}
                      onClick={() => setExpandedId(expandedId === e.id ? null : e.id)}
                    >
                      <span>{e.text}</span>
                      <span className="tabular-nums whitespace-nowrap opacity-60">
                        {e.time || 'All day'}
                      </span>
                    </button>
                    {expandedId === e.id && renderControls(e)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const isNext = nextTimed?.id === entry.id
              return (
                <div key={entry.id}>
                  <button
                    className="w-full flex justify-between gap-16 text-left"
                    onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                  >
                    <span className="text-acc whitespace-nowrap tabular-nums">
                      {dayjs(entry.date).format('dddd, MMMM D, YYYY')}
                      {entry.time && <span className="text-acc/40"> {entry.time}</span>}
                    </span>
                    <span className="text-acc text-right">
                      {entry.text}
                    </span>
                  </button>
                  {isNext && nextDelta !== null && nextDelta < 24 * 60 * 60 * 1000 && (
                    <div className="text-acc/40 text-right tabular-nums">
                      {formatCountdown(nextDelta)}
                    </div>
                  )}
                  {expandedId === entry.id && renderControls(entry)}
                </div>
              )
            })}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">{isError ? 'Calendar offline.' : 'No upcoming dates.'}</div>
        )}
      </div>
    </Block>
  )
}
