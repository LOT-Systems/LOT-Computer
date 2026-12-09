/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { Block, Button } from '#client/components/ui'
import { useCalendar, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  $calendarSystemAlerts,
  notificationsSupported,
  toggleCalendarSystemAlerts,
} from '#client/stores/calendar'
import {
  CalendarEntry,
  ENTRY_TYPES,
  EntryType,
  TYPE_CODE,
  buildEntries,
  formatTMinus,
  getMonthGrid,
  getNextEvent,
  getUpcoming,
  isValidTime,
  parseLocal,
  toDateKey,
} from '#client/utils/calendar'
import { useSetEntryStatus } from './CalendarAlerts'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function useNow(fastMode: boolean) {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), fastMode ? 1000 : 30_000)
    return () => clearInterval(id)
  }, [fastMode])
  return now
}

function EntryRow({
  entry,
  showDate,
  isOpen,
  onToggle,
  onStatus,
}: {
  entry: CalendarEntry
  showDate: boolean
  isOpen: boolean
  onToggle: () => void
  onStatus: (s: 'done' | 'cancelled' | 'open') => void
}) {
  const closed = entry.status !== 'open'
  const when = showDate
    ? `${dayjs(entry.date).format('dddd, MMMM D, YYYY')}${entry.time ? ` · ${entry.time}` : ''}`
    : entry.time || 'All day'
  return (
    <div>
      <button
        className={cn(
          'flex justify-between gap-16 w-full text-left transition-opacity',
          entry.status === 'done' && 'text-acc/40 line-through',
          entry.status === 'cancelled' && 'text-acc/20 line-through',
          !closed && 'text-acc hover:opacity-60'
        )}
        onClick={onToggle}
      >
        <span className="whitespace-nowrap tabular-nums">{when}</span>
        <span className="text-right break-words min-w-0">{entry.text}</span>
      </button>
      {isOpen && (
        <div className="flex gap-16 mt-4 mb-8 text-acc/40">
          <span className="uppercase tracking-widest">{TYPE_CODE[entry.type]}</span>
          {!closed && entry.type !== 'note' && (
            <button className="hover:text-acc transition-opacity" onClick={() => onStatus('done')}>
              Done
            </button>
          )}
          {!closed && (
            <button className="hover:text-acc transition-opacity" onClick={() => onStatus('cancelled')}>
              Cancel
            </button>
          )}
          {closed && (
            <button className="hover:text-acc transition-opacity" onClick={() => onStatus('open')}>
              Restore
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: calendarLogs, isLoading, isError } = useCalendar()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const setStatus = useSetEntryStatus()
  const systemAlerts = useStore($calendarSystemAlerts)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)

  const entries = React.useMemo(() => buildEntries(calendarLogs || []), [calendarLogs])

  // Tick every second only when the next event is within 24h — otherwise 30s.
  const coarseNow = useNow(false)
  const nextEvent = React.useMemo(() => getNextEvent(entries, coarseNow), [entries, coarseNow])
  const isSoon = !!nextEvent && (nextEvent.at as number) - coarseNow.getTime() < 24 * 3600 * 1000
  const now = useNow(isSoon)

  const today = toDateKey(now)
  const upcomingEntries = React.useMemo(() => getUpcoming(entries, now), [entries, now])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => {
      if (e.status === 'open') set.add(e.date)
    })
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthGrid(viewMonth.year, viewMonth.month),
    [viewMonth]
  )

  const shiftMonth = (delta: number) =>
    setViewMonth(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const handleDateClick = (key: string) => {
    setSelectedDate(selectedDate === key ? null : key)
    setFormError(null)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text || isSaving) return
    const time = entryTime.trim()
    if (time && !isValidTime(time)) {
      setFormError('Time must be HH:MM')
      return
    }
    const at = time ? parseLocal(selectedDate, time) : null
    if (time && !at) {
      setFormError('Invalid date')
      return
    }

    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate
    const type = entryType

    createLog(
      {
        text: `[SCHEDULE] ${type}: ${text} (${dateLabel}${time ? ` · ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: {
          date,
          text,
          entryType: type,
          ...(time && at
            ? { time, at: at.toISOString(), tzOffset: at.getTimezoneOffset() }
            : {}),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['/api/calendar'])
          queryClient.invalidateQueries(['/api/logs'])
          try {
            recordCalendarSignal(type, date)
          } catch (_) {}
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
          setFormError(null)
        },
        onError: () => setFormError('Not saved — retry'),
      }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      const d = new Date()
      setViewMonth({ year: d.getFullYear(), month: d.getMonth() })
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  const viewLabel = dayjs(new Date(viewMonth.year, viewMonth.month, 1)).format('MMMM, YYYY')

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16">
          <Button onClick={handleToggleCalendar}>
            {isCalendarOpen ? 'Close' : 'Add date'}
          </Button>
        </div>

        {nextEvent && (
          <div className="flex justify-between gap-16 mb-16 tabular-nums">
            <span className="text-acc/40 uppercase tracking-widest whitespace-nowrap">
              Next {formatTMinus(nextEvent.at as number, now.getTime())}
            </span>
            <span className="text-acc text-right break-words min-w-0">
              {nextEvent.text}
            </span>
          </div>
        )}

        {isCalendarOpen && (
          <div className="mb-16">
            <div className="flex items-center gap-8 mb-8">
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => shiftMonth(-1)}
              >
                {'<—'}
              </button>
              <span className="text-acc">{viewLabel}</span>
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => shiftMonth(1)}
              >
                {'—>'}
              </button>
            </div>

            <div className="space-y-1">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex gap-0">
                  {week.map((d, di) => {
                    const key = toDateKey(d)
                    const isToday = key === today
                    const isCurrentMonth = d.getMonth() === viewMonth.month
                    const isSelected = key === selectedDate
                    const hasEntry = datesWithEntries.has(key)

                    return (
                      <button
                        key={key}
                        onClick={() => handleDateClick(key)}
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
                        {DAY_LETTERS[di]}
                        {d.getDate()}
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
                  <button
                    onClick={() => {
                      setIsAddingEntry(false)
                      setFormError(null)
                    }}
                    className="ml-auto text-acc/40 hover:text-acc/60 transition-opacity"
                  >
                    Cancel
                  </button>
                </div>
                <div className="flex gap-8 items-center">
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    aria-label="Time (optional)"
                    title="Time (optional) — enables T-15 / T-0 alerts"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[6.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving || !entryText.trim()}>
                    Add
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
                <div className="space-y-1">
                  {entriesOnDate.map((e) => (
                    <EntryRow
                      key={e.id}
                      entry={e}
                      showDate={false}
                      isOpen={expandedId === e.id}
                      onToggle={() => setExpandedId(expandedId === e.id ? null : e.id)}
                      onStatus={(s) => setStatus(e, s)}
                    />
                  ))}
                </div>
              </div>
            )}

            {notificationsSupported() && (
              <div className="mt-16">
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => toggleCalendarSystemAlerts()}
                >
                  System alerts: {systemAlerts ? 'On' : 'Off'}
                </button>
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                showDate
                isOpen={expandedId === entry.id}
                onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                onStatus={(s) => setStatus(entry, s)}
              />
            ))}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">
            {isLoading ? 'Loading...' : isError ? 'Calendar offline.' : 'No upcoming dates.'}
          </div>
        )}
      </div>
    </Block>
  )
}
