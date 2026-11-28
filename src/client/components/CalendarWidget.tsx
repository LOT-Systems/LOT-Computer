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
import { useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import { dismissCalendarAlertsFor } from '#client/stores/calendar'
import {
  CAL_ENTRY_TYPES,
  CalEntry,
  CalEntryType,
  CalStatus,
  entryTimestamp,
  formatCountdown,
  nextTimedEntry,
  parseTimeInput,
  reduceCalendar,
} from '#client/utils/calendar'

/** Countdown line appears when the next timed entry is within this window. */
const COUNTDOWN_WINDOW_MS = 24 * 60 * 60 * 1000

type EntryType = CalEntryType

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
  const queryClient = useQueryClient()
  const { data: ledger } = useCalendar()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [timeError, setTimeError] = React.useState(false)
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [activeEntryId, setActiveEntryId] = React.useState<string | null>(null)

  const entries = React.useMemo<CalEntry[]>(
    () => reduceCalendar(ledger || []).entries,
    [ledger]
  )
  const openEntries = React.useMemo(() => entries.filter(e => e.status === 'open'), [entries])

  // Clock — 1s resolution only while a countdown is visible, otherwise 30s.
  const [now, setNow] = React.useState(() => Date.now())
  const next = React.useMemo(() => nextTimedEntry(openEntries, now), [openEntries, now])
  const nextAt = next ? entryTimestamp(next) : null
  const showCountdown = nextAt !== null && nextAt - now <= COUNTDOWN_WINDOW_MS
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), showCountdown ? 1000 : 30000)
    return () => window.clearInterval(id)
  }, [showCountdown])

  const todayKey = dayjs(now).format('YYYY-MM-DD')

  const upcomingEntries = React.useMemo(() => {
    // Overdue tasks/calls stay on the board until resolved; notes expire with their day.
    const overdue = openEntries.filter(e => e.date < todayKey && e.type !== 'note').slice(-5)
    const ahead = openEntries.filter(e => e.date >= todayKey).slice(0, 10)
    return [...overdue, ...ahead]
  }, [openEntries, todayKey])

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate && e.status !== 'cancelled')
  }, [entries, selectedDate])

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    openEntries.forEach(e => set.add(e.date))
    return set
  }, [openEntries])

  const refresh = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }, [queryClient])

  const today = todayKey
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

  const handleAddEntry = () => {
    if (!selectedDate || !entryText.trim() || isSaving) return
    const time = parseTimeInput(entryTime)
    if (time === undefined) {
      setTimeError(true)
      return
    }

    const text = entryText.trim()
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog({
      text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
      event: 'calendar_entry',
      metadata: { date, time, text, entryType },
    }, {
      onSuccess: () => {
        refresh()
        try { recordCalendarSignal(entryType, date) } catch (_) {}
      },
    })

    // First timed entry is a user gesture — the right moment to ask for
    // system notifications so alerts reach a backgrounded tab.
    if (time && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }

    setEntryText('')
    setEntryTime('')
    setTimeError(false)
    setIsAddingEntry(false)
  }

  const setStatus = (entry: CalEntry, status: CalStatus) => {
    setActiveEntryId(null)
    if (status !== 'open') dismissCalendarAlertsFor(entry.id)
    createLog({
      text: `[SCHEDULE] ${status === 'cancelled' ? 'cancelled' : status}: ${entry.text}`,
      event: 'calendar_status',
      metadata: { entryId: entry.id, status, date: entry.date, text: entry.text },
    }, { onSuccess: refresh })
  }

  const renderEntryActions = (entry: CalEntry) => (
    <div className="flex gap-16 mt-4 mb-8 text-acc/40">
      {entry.type !== 'note' && (
        <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'done')}>
          Done
        </button>
      )}
      <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'cancelled')}>
        {entry.type === 'note' ? 'Remove' : 'Cancel'}
      </button>
    </div>
  )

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

        {showCountdown && next && nextAt !== null && (
          <div className="mb-16 flex flex-col tablet:flex-row tablet:justify-between tablet:gap-16 tabular-nums">
            <span className="text-acc tracking-widest whitespace-nowrap">{formatCountdown(nextAt, now)}</span>
            <span className="text-acc/40 tablet:text-right truncate min-w-0">
              <span className="uppercase tracking-widest">{next.type}</span> · {next.time} · {next.text}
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
                    <div className="text-acc/30 hidden tablet:flex items-center ml-4 whitespace-nowrap">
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
                className="tablet:hidden mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
                onClick={() => setIsAddingEntry(true)}
              >
                Note / Task / Call
              </button>
            )}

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
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={e => { setEntryTime(e.target.value); setTimeError(false) }}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HH:MM"
                    aria-label="Time (optional)"
                    aria-invalid={timeError}
                    maxLength={7}
                    className={cn(
                      'bg-transparent border text-acc px-4 py-2 w-[4.5em] outline-none tabular-nums',
                      timeError ? 'border-acc' : 'border-acc/20 focus:border-acc/40'
                    )}
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                {timeError && (
                  <div className="text-acc/60 mt-4">Time format: 14:30, 930, 9pm — or leave blank for all day.</div>
                )}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map(e => (
                  <div key={e.id}>
                    <button
                      className={cn(
                        'flex gap-8 text-left w-full mb-1',
                        e.status === 'done' ? 'text-acc/30 line-through' : 'text-acc/80 hover:text-acc'
                      )}
                      onClick={() => e.status === 'open' && setActiveEntryId(activeEntryId === e.id ? null : e.id)}
                    >
                      <span className="tabular-nums text-acc/40 w-[3em] shrink-0">{e.time || '—'}</span>
                      <span className="uppercase tracking-widest text-acc/40 shrink-0">{e.type}</span>
                      <span className="break-words min-w-0">{e.text}</span>
                    </button>
                    {activeEntryId === e.id && e.status === 'open' && renderEntryActions(e)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const isOverdue = entry.date < todayKey ||
                (entry.date === todayKey && !!entry.time && entryTimestamp(entry) < now)
              return (
                <div key={entry.id}>
                  <button
                    className="flex flex-col tablet:flex-row tablet:justify-between tablet:gap-16 w-full text-left"
                    onClick={() => setActiveEntryId(activeEntryId === entry.id ? null : entry.id)}
                  >
                    <span className={cn('whitespace-nowrap tabular-nums', isOverdue ? 'text-acc/40' : 'text-acc')}>
                      <span className="tablet:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
                      <span className="hidden tablet:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
                      {entry.time && ` ${entry.time}`}
                    </span>
                    <span className={cn('tablet:text-right break-words min-w-0', isOverdue ? 'text-acc/40' : 'text-acc')}>
                      {isOverdue && entry.type !== 'note' && <span className="uppercase tracking-widest">Overdue · </span>}
                      {entry.text}
                    </span>
                  </button>
                  {activeEntryId === entry.id && renderEntryActions(entry)}
                </div>
              )
            })}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}
      </div>
    </Block>
  )
}
