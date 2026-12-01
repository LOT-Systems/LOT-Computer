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
import {
  CalendarEntry,
  EntryType,
  buildEntries,
  formatCountdown,
  formatDTG,
  parseTime,
  typeCode,
  upcoming,
} from '#client/utils/calendar'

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
  const { data: calLogs = [] } = useCalendar()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [armedId, setArmedId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  // Minute clock — keeps countdowns and "today" honest across midnight.
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(new Date())
    }, 30_000)
    return () => window.clearInterval(id)
  }, [])

  const entries = React.useMemo(() => buildEntries(calLogs), [calLogs])
  const upcomingEntries = React.useMemo(() => upcoming(entries, now, 10), [entries, now])

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate && e.status !== 'cancelled')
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

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    if (selectedDate === key) {
      setSelectedDate(null)
    } else {
      setSelectedDate(key)
    }
  }

  const refresh = () => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }

  const handleAddEntry = () => {
    if (!selectedDate || !entryText.trim() || isSaving) return

    const rawTime = entryTime.trim()
    const time = rawTime ? parseTime(rawTime) : null
    if (rawTime && !time) {
      setError('Time format: HH:MM (24h)')
      return
    }
    setError(null)

    const text = entryText.trim()
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')

    createLog({
      text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ' · ' + time : ''})`,
      event: 'calendar_entry',
      metadata: {
        date: selectedDate,
        time,
        text,
        entryType,
      },
    }, {
      onSuccess: () => {
        refresh()
        try { recordCalendarSignal(entryType, selectedDate!) } catch (_) {}
      },
      onError: () => setError('Not saved. Retry.'),
    })

    // Timed entries can alert while the tab is in the background — ask once,
    // inside the user gesture, never nag.
    try {
      if (time && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {})
      }
    } catch (_) {}

    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const closeEntry = (entry: CalendarEntry, action: 'done' | 'cancel') => {
    setArmedId(null)
    createLog({
      text: `[CAL-${action === 'done' ? 'DONE' : 'CANCEL'}] ${typeCode(entry.type)} · ${entry.text} · ${formatDTG(new Date())}`,
      event: 'calendar_ack',
      metadata: {
        entryId: entry.id,
        action,
        entryType: entry.type,
        date: entry.date,
        time: entry.time,
        text: entry.text,
      },
    }, { onSuccess: refresh })
  }

  const renderEntryActions = (entry: CalendarEntry) =>
    armedId === entry.id && entry.status === 'open' ? (
      <span className="flex gap-8 whitespace-nowrap">
        {entry.type !== 'note' && (
          <button className="text-acc/60 hover:text-acc" onClick={() => closeEntry(entry, 'done')}>Done</button>
        )}
        <button className="text-acc/40 hover:text-acc" onClick={() => closeEntry(entry, 'cancel')}>Cancel</button>
        <button className="text-acc/20 hover:text-acc" onClick={() => setArmedId(null)}>×</button>
      </span>
    ) : null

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
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={e => { setEntryTime(e.target.value); setError(null) }}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HH:MM"
                    aria-label="Time (24h, optional)"
                    maxLength={5}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[5em] tabular-nums outline-none focus:border-acc/40"
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                {error && <div className="text-acc/60 mt-4">{error}</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                {entriesOnDate.map(e => (
                  <div key={e.id} className="flex justify-between gap-16 mb-1">
                    <button
                      className={cn('text-left', e.status === 'done' ? 'text-acc/30 line-through' : 'text-acc/80')}
                      onClick={() => setArmedId(armedId === e.id ? null : e.id)}
                    >
                      <span className="tabular-nums text-acc/40 mr-8">{e.time || '——:——'}</span>
                      {e.text}
                    </button>
                    {renderEntryActions(e)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const countdown = formatCountdown(entry, now)
              const imminent = entry.time
                ? countdown === 'T-0' || countdown.startsWith('T+') || /^T-00:(0\d|1[0-5])$/.test(countdown)
                : countdown === 'TODAY'
              return (
                <div key={entry.id} className="flex flex-wrap justify-between gap-x-16">
                  <span className="text-acc whitespace-nowrap">
                    <span className="hidden tablet:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
                    <span className="tablet:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
                    {entry.time && <span className="tabular-nums"> · {entry.time}</span>}
                  </span>
                  {renderEntryActions(entry) || (
                    <button
                      className="text-acc text-right"
                      onClick={() => setArmedId(entry.id)}
                    >
                      {entry.text}
                      <span className={cn('tabular-nums whitespace-nowrap ml-8', imminent ? 'text-acc' : 'text-acc/30')}>
                        {countdown}
                      </span>
                    </button>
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
