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
  type CalendarEntry,
  type EntryStatus,
  type EntryType,
  buildEntries,
  entryDueAt,
  formatClock,
  formatCountdown,
  parseTimeInput,
} from '#client/utils/calendar'
import { CALENDAR_CHANGED_EVENT, writeCalendarMirror } from './CalendarAlerts'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UPCOMING_LIMIT = 10
const CLOCK_TICK_MS = 30_000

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

function getNotificationPermission(): NotificationPermission | 'unsupported' {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [formError, setFormError] = React.useState<string | null>(null)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())
  const [permission, setPermission] = React.useState(getNotificationPermission)

  // Countdowns and "today" stay live without a reload.
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS)
    return () => clearInterval(id)
  }, [])

  const entries = React.useMemo(() => buildEntries(logs), [logs])

  // Keep the alert console's offline mirror fresh whenever we have logs.
  React.useEffect(() => {
    if (!logs.length) return
    writeCalendarMirror(entries)
    window.dispatchEvent(new Event(CALENDAR_CHANGED_EVENT))
  }, [entries, logs.length])

  const today = dayjs(now).format('YYYY-MM-DD')

  const upcomingEntries = React.useMemo(
    () =>
      entries
        .filter(e => e.status === 'open' && e.date >= today)
        .slice(0, UPCOMING_LIMIT),
    [entries, today]
  )

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => {
      if (e.status === 'open') set.add(e.date)
    })
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    setFormError(null)
  }

  const handleAddEntry = () => {
    if (!selectedDate || isSaving) return
    const text = entryText.trim()
    if (!text) {
      setFormError('TEXT REQUIRED')
      return
    }
    const time = parseTimeInput(entryTime)
    if (time === undefined) {
      setFormError('TIME: HHMM 24H')
      return
    }
    setFormError(null)

    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const timeLabel = time ? ` ${formatClock(time)}` : ''
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${timeLabel})`,
        event: 'calendar_entry',
        metadata: { date, time, text, entryType },
      },
      {
        onSuccess: () => {
          queryClient.refetchQueries(['/api/logs'])
          try { recordCalendarSignal(entryType, date) } catch (_) {}
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
        },
        onError: () => setFormError('UPLINK FAILED — RETRY'),
      }
    )
  }

  const setStatus = (entry: CalendarEntry, status: EntryStatus) => {
    setExpandedId(null)
    createLog(
      {
        text: `[SCHEDULE] ${status}: ${entry.text}`,
        event: 'calendar_status',
        metadata: { entryId: entry.id, status, via: 'widget' },
      },
      { onSuccess: () => queryClient.refetchQueries(['/api/logs']) }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleEnableAlerts = () => {
    if (permission !== 'default') return
    try {
      Notification.requestPermission().then(p => setPermission(p)).catch(() => {})
    } catch {}
  }

  const countdownFor = (e: CalendarEntry) =>
    e.time
      ? formatCountdown(entryDueAt(e), now)
      : e.date === today
        ? 'TODAY'
        : formatCountdown(dayjs(e.date).startOf('day').valueOf(), dayjs(today).startOf('day').valueOf())

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center gap-16">
          <Button onClick={handleToggleCalendar}>Add date</Button>
          {permission === 'default' && (
            <button
              className="text-acc/30 hover:text-acc/60 transition-opacity"
              onClick={handleEnableAlerts}
            >
              Enable alerts
            </button>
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80',
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                        {hasEntry && isCurrentMonth ? '·' : ''}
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
                    onChange={e => setEntryTime(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HHMM"
                    aria-label="Time (24h, optional)"
                    maxLength={5}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[5em] tabular-nums outline-none focus:border-acc/40"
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
                  <Button onClick={handleAddEntry} disabled={isSaving}>Add</Button>
                </div>
                {formError && (
                  <div className="mt-4 text-acc/60 uppercase tracking-wider tabular-nums">
                    {formError}
                  </div>
                )}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map(e => (
                  <div
                    key={e.id}
                    className={cn(
                      'flex gap-8 mb-1',
                      e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through'
                    )}
                  >
                    <span className="tabular-nums whitespace-nowrap">{formatClock(e.time)}</span>
                    <span>{e.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const isExpanded = expandedId === entry.id
              const countdown = countdownFor(entry)
              const overdue = countdown.startsWith('T+')
              return (
                <div key={entry.id}>
                  <button
                    className="w-full flex flex-col phone:flex-row phone:justify-between phone:gap-16 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  >
                    <span className="text-acc whitespace-nowrap">
                      <span className="phone:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
                      <span className="hidden phone:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
                      {entry.time && (
                        <span className="tabular-nums"> {formatClock(entry.time)}</span>
                      )}
                    </span>
                    <span className="text-acc phone:text-right">{entry.text}</span>
                  </button>
                  {isExpanded && (
                    <div className="flex flex-wrap justify-between gap-x-16 text-acc/40 tabular-nums uppercase tracking-wider">
                      <span className={cn('whitespace-nowrap', overdue && 'text-acc')}>
                        {entry.type} · {countdown}
                      </span>
                      <span className="flex gap-16">
                        <button
                          className="hover:text-acc transition-opacity"
                          onClick={() => setStatus(entry, 'done')}
                        >
                          Done
                        </button>
                        <button
                          className="hover:text-acc transition-opacity"
                          onClick={() => setStatus(entry, 'cancelled')}
                        >
                          Cancel
                        </button>
                      </span>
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
      </div>
    </Block>
  )
}
