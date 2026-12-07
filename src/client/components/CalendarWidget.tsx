/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { Block, Button } from '#client/components/ui'
import { useCalendarAction, useCalendarLogs, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  type CalendarEntry,
  type EntryType,
  ENTRY_TYPES,
  foldEntries,
  formatCountdown,
  formatHrs,
  getMonthWeeks,
  getOverdue,
  getUpcoming,
  isValidTime,
  parseLocal,
  scheduleLogText,
  typeCode,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** Re-render on the minute so countdowns stay true without a fast ticker. */
function useMinuteClock(): Dayjs {
  const [now, setNow] = React.useState(() => dayjs())
  React.useEffect(() => {
    let interval: number | undefined
    const align = window.setTimeout(() => {
      setNow(dayjs())
      interval = window.setInterval(() => setNow(dayjs()), 60_000)
    }, 60_000 - (Date.now() % 60_000))
    return () => {
      window.clearTimeout(align)
      if (interval) window.clearInterval(interval)
    }
  }, [])
  return now
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: calendarLogs = [], isLoading } = useCalendarLogs()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const { mutate: act } = useCalendarAction()
  const armed = useStore(stores.isCalendarAlertsArmed)
  const now = useMinuteClock()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const entries = React.useMemo(() => foldEntries(calendarLogs), [calendarLogs])
  const today = now.format('YYYY-MM-DD')
  const upcomingEntries = React.useMemo(() => getUpcoming(entries, now), [entries, now])
  const overdueEntries = React.useMemo(() => getOverdue(entries, now), [entries, now])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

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
    setSelectedDate(selectedDate === key ? null : key)
    setError(null)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text || isSaving) return
    const time = isValidTime(entryTime) ? entryTime : null
    if (entryTime && !time) {
      setError('Time must be HH:MM.')
      return
    }
    const draft = { date: selectedDate, time, text, type: entryType }

    createLog(
      {
        text: scheduleLogText(draft),
        event: 'calendar_entry',
        metadata: { date: selectedDate, time, text, entryType },
      },
      {
        onSuccess: () => {
          refresh()
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
          setError(null)
          try { recordCalendarSignal(entryType, selectedDate) } catch (_) {}
        },
        onError: () => setError('Not saved. Retry.'),
      }
    )
  }

  const handleAction = (entry: CalendarEntry, action: 'done' | 'cancelled') => {
    setActiveId(null)
    act({ entryId: entry.id, action }, { onSuccess: refresh })
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleToggleAlerts = () => {
    const next = !armed
    stores.isCalendarAlertsArmed.set(next)
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  }

  const renderEntryRow = (entry: CalendarEntry, overdue = false) => {
    const isActive = activeId === entry.id
    const due = parseLocal(entry.date, entry.time)
    const passed = entry.time ? now.isAfter(due) : entry.date < today
    return (
      <div key={entry.id}>
        <button
          className="flex w-full justify-between gap-16 text-left text-acc"
          onClick={() => setActiveId(isActive ? null : entry.id)}
        >
          <span className="whitespace-nowrap">
            {due.format('ddd, MMM D')}
            {entry.time && <span className="opacity-40"> {entry.time}</span>}
          </span>
          <span className="text-right break-words min-w-0">{entry.text}</span>
        </button>
        {isActive && (
          <div className="flex justify-between gap-16 text-acc/40 tabular-nums uppercase tracking-widest text-[11px] mt-2 mb-8">
            <span className={cn((overdue || passed) && 'text-acc/80')}>
              {typeCode(entry.type)} · {overdue ? 'OVERDUE' : formatCountdown(entry, now)} · {formatHrs(entry.time)}
            </span>
            <span className="flex gap-16">
              {entry.type !== 'note' && (
                <button className="hover:text-acc" onClick={() => handleAction(entry, 'done')}>
                  Done
                </button>
              )}
              <button className="hover:text-acc" onClick={() => handleAction(entry, 'cancelled')}>
                {entry.type === 'note' ? 'Clear' : 'Cancel'}
              </button>
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center gap-16">
          <Button onClick={handleToggleCalendar}>
            {isCalendarOpen ? 'Close' : 'Add date'}
          </Button>
          <button
            className="text-acc/40 hover:text-acc transition-opacity"
            onClick={handleToggleAlerts}
            title="On-screen alerts at T-15 and T-0"
          >
            Alerts: {armed ? 'On' : 'Off'}
          </button>
        </div>

        {isCalendarOpen && (
          <div className="mb-16">
            <div className="flex items-center gap-8 mb-8">
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setViewMonth(viewMonth.subtract(1, 'month'))}
                aria-label="Previous month"
              >
                {'<—'}
              </button>
              <span className="text-acc">{viewMonth.format('MMMM, YYYY')}</span>
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setViewMonth(viewMonth.add(1, 'month'))}
                aria-label="Next month"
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
                          isToday && 'font-bold text-acc',
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && (hasEntry ? 'text-acc/80' : 'text-acc/40'),
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                        {hasEntry && !isToday ? '·' : ''}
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
                  <span className="text-acc/30 ml-auto">
                    {parseLocal(selectedDate).format('ddd, MMM D')}
                  </span>
                </div>
                <div className="flex gap-8 items-center">
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={200}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddEntry() }}
                    aria-label="Time (optional)"
                    title="Time (optional) — leave empty for all day"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[7em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving || !entryText.trim()}>
                    Add
                  </Button>
                </div>
                {error && <div className="text-acc/60 mt-4">{error}</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {parseLocal(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map((e) => (
                  <div
                    key={e.id}
                    className={cn('mb-1', e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through')}
                  >
                    {e.time && <span className="opacity-60 tabular-nums">{e.time} </span>}
                    {e.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {overdueEntries.length > 0 && (
          <div className="space-y-1 mb-8">
            <div className="text-acc/40 uppercase tracking-widest text-[11px]">
              Overdue · {overdueEntries.length}
            </div>
            {overdueEntries.slice(-5).map((e) => renderEntryRow(e, true))}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">{upcomingEntries.map((e) => renderEntryRow(e))}</div>
        )}

        {!isLoading && upcomingEntries.length === 0 && overdueEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}
      </div>
    </Block>
  )
}
