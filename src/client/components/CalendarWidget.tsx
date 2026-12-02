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
import { useCalendarLedger } from '#client/hooks/useCalendarLedger'
import {
  entryDayEnd,
  entryDueAt,
  formatCountdown,
  LEAD_MS,
  T0_GRACE_MS,
  parseTimeInput,
  type CalendarEntry,
  type CalendarEntryType,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const ENTRY_TYPES: CalendarEntryType[] = ['note', 'task', 'call']
const UPCOMING_LIMIT = 10

function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs().year(year).month(month).date(1).startOf('day')
  const last = first.endOf('month')
  const isoDay = first.day() === 0 ? 6 : first.day() - 1
  let current = first.subtract(isoDay, 'day')

  const weeks: Dayjs[][] = []
  while (weeks.length < 6 && (!current.isAfter(last, 'day') || weeks.length < 5)) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) {
      week.push(current)
      current = current.add(1, 'day')
    }
    weeks.push(week)
  }
  return weeks
}

function useNow(intervalMs: number) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(Date.now())
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

function notificationState(): 'unsupported' | NotificationPermission {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
}

export function CalendarWidget() {
  const { entries, isLoading, isError, addEntry, setStatus } = useCalendarLedger()
  const now = useNow(30 * 1000)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<CalendarEntryType>('note')
  const [formError, setFormError] = React.useState<string | null>(null)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [notify, setNotify] = React.useState(notificationState)

  const upcomingEntries = React.useMemo(
    () => entries.filter((e) => e.status === 'open' && entryDayEnd(e) >= now).slice(0, UPCOMING_LIMIT),
    [entries, now]
  )

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => { if (e.status === 'open') set.add(e.date) })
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
    setIsAddingEntry(false)
    setFormError(null)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text) return
    const time = parseTimeInput(entryTime)
    if (time === undefined) {
      setFormError('Time: HH:MM, 24h')
      return
    }
    const date = selectedDate
    const type = entryType
    addEntry({ date, time, text, type })
      .then(() => {
        try { recordCalendarSignal(type, date) } catch (_) {}
      })
      .catch(() => setFormError('Not saved. Retry.'))

    setFormError(null)
    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleNotifyClick = () => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return
    Notification.requestPermission().then(setNotify).catch(() => {})
  }

  const formatDay = (e: CalendarEntry) => {
    const d = dayjs(e.date)
    return d.format(d.year() === dayjs(now).year() ? 'dddd, MMMM D' : 'dddd, MMMM D, YYYY')
  }

  const renderActions = (e: CalendarEntry) => (
    <span className="flex gap-16 text-acc/40">
      {e.status === 'open' ? (
        <>
          <button className="hover:text-acc transition-opacity" onClick={() => setStatus(e, 'done')}>
            Done
          </button>
          <button className="hover:text-acc transition-opacity" onClick={() => setStatus(e, 'cancelled')}>
            Scrub
          </button>
        </>
      ) : (
        <button className="hover:text-acc transition-opacity" onClick={() => setStatus(e, 'open')}>
          Reopen
        </button>
      )}
    </span>
  )

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16">
          <Button onClick={handleToggleCalendar}>
            {isCalendarOpen ? 'Close' : 'Add date'}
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
                    onChange={(e) => { setEntryTime(e.target.value); setFormError(null) }}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HH:MM"
                    maxLength={5}
                    aria-label="Time (optional)"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[4.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                <div className="mt-4 text-acc/40">
                  {formError || 'Time optional. Alerts at T-15 and T-0; all-day at 09:00.'}
                </div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map((e) => (
                  <div key={e.id} className="flex justify-between gap-16 mb-1">
                    <span className={cn('min-w-0 break-words', e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through')}>
                      {e.time && <span className="tabular-nums mr-8">{e.time}</span>}
                      {e.text}
                    </span>
                    {renderActions(e)}
                  </div>
                ))}
              </div>
            )}

            {notify !== 'unsupported' && (
              <div className="mt-8 text-acc/40">
                <button
                  className={cn(notify === 'default' && 'hover:text-acc transition-opacity')}
                  onClick={handleNotifyClick}
                  disabled={notify !== 'default'}
                >
                  System alerts: {notify === 'granted' ? 'On' : notify === 'denied' ? 'Blocked' : 'Off'}
                </button>
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map((entry) => {
              const dueAt = entryDueAt(entry)
              const countdown = entry.time ? formatCountdown(dueAt, now) : null
              const isImminent = !!entry.time && dueAt - now <= LEAD_MS && now - dueAt <= T0_GRACE_MS
              const isExpanded = expandedId === entry.id
              return (
                <div key={entry.id}>
                  <button
                    className="w-full flex justify-between gap-16 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  >
                    <span className="text-acc whitespace-nowrap">
                      {formatDay(entry)}
                      {entry.time && <span className="tabular-nums">{' · '}{entry.time}</span>}
                    </span>
                    <span className={cn('text-acc text-right min-w-0 break-words', isImminent && 'blink')}>
                      {entry.text}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="flex justify-between gap-16 text-acc/40 mt-1 mb-4">
                      <span className="uppercase tracking-widest tabular-nums">
                        {entry.type}{countdown ? ` · ${countdown}` : ''}
                      </span>
                      {renderActions(entry)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">
            {isLoading ? 'Loading...' : isError ? 'Calendar offline. Retrying.' : 'No upcoming dates.'}
          </div>
        )}
      </div>
    </Block>
  )
}
