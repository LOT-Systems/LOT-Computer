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
import { useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  CalendarEntry,
  ENTRY_TYPES,
  EntryType,
  entryRef,
  entryTimestamp,
  formatCountdown,
  formatMilTime,
  normalizeTime,
} from '#client/utils/calendar'
import {
  appendLogToCache,
  requestAlertPermission,
  useCalendarEntries,
  useSetEntryStatus,
} from '#client/components/CalendarAlerts'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UPCOMING_LIMIT = 10
const MAX_TEXT = 200

/**
 * ISO (Mon-first) weeks covering a month. Built from a fixed 1st-of-month
 * date — `dayjs().month(m)` overflows on the 29th–31st (Jan 31 → "Feb" = Mar 3).
 */
export function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs(new Date(year, month, 1))
  const last = first.endOf('month')
  const isoDay = first.day() === 0 ? 6 : first.day() - 1
  let current = first.subtract(isoDay, 'day')

  const weeks: Dayjs[][] = []
  while ((!current.isAfter(last, 'day') || weeks.length < 5) && weeks.length < 6) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) {
      week.push(current)
      current = current.add(1, 'day')
    }
    weeks.push(week)
  }
  return weeks
}

/** Re-render on a fixed cadence so countdowns stay honest. */
function useNow(intervalMs: number): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) setNow(Date.now())
    }, intervalMs)
    const onVis = () => !document.hidden && setNow(Date.now())
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [intervalMs])
  return now
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { entries } = useCalendarEntries()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const setStatus = useSetEntryStatus()
  const now = useNow(30_000)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [timeError, setTimeError] = React.useState(false)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)

  const today = dayjs(now).format('YYYY-MM-DD')

  const openEntries = React.useMemo(() => entries.filter(e => e.status === 'open'), [entries])

  const upcomingEntries = React.useMemo(
    () => openEntries.filter(e => e.date >= today),
    [openEntries, today]
  )

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate && e.status !== 'cancelled') : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    openEntries.forEach(e => set.add(e.date))
    return set
  }, [openEntries])

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    if (selectedDate === key) setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    const text = entryText.trim().slice(0, MAX_TEXT)
    if (!selectedDate || !text || isSaving) return

    let time: string | null = null
    if (entryTime.trim()) {
      time = normalizeTime(entryTime)
      if (!time) {
        setTimeError(true)
        return
      }
    }

    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${formatMilTime(time)}` : ''})`,
        event: 'calendar_entry',
        metadata: { date, time, text, entryType },
      },
      {
        onSuccess: log => {
          appendLogToCache(queryClient, log)
          try { recordCalendarSignal(entryType, date) } catch (_) {}
        },
      }
    )

    if (time) requestAlertPermission()
    setEntryText('')
    setEntryTime('')
    setTimeError(false)
    setIsAddingEntry(false)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

  const visibleUpcoming = upcomingEntries.slice(0, UPCOMING_LIMIT)
  const moreCount = upcomingEntries.length - visibleUpcoming.length

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar} contentClassName="min-w-0">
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

            <div className="space-y-1 overflow-x-auto">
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
                          'min-w-[2.1em] tablet:min-w-[2.5em] text-left tabular-nums',
                          isToday && 'font-bold',
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && 'text-acc/40',
                          isToday && 'text-acc',
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80',
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                        {hasEntry && <span className="opacity-60">·</span>}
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
                className="tablet:hidden mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
                onClick={() => setIsAddingEntry(true)}
              >
                Note / Task / Call
              </button>
            )}

            {isAddingEntry && selectedDate && (
              <div className="mt-8">
                <div className="flex gap-8 mb-8">
                  {ENTRY_TYPES.map(t => (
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
                    maxLength={MAX_TEXT}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={e => { setEntryTime(e.target.value); setTimeError(false) }}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder="HHMM"
                    aria-label="Time (optional, 24h)"
                    className={cn(
                      'bg-transparent border text-acc px-4 py-2 w-[5em] tabular-nums outline-none',
                      timeError ? 'border-acc' : 'border-acc/20 focus:border-acc/40'
                    )}
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving}>Add</Button>
                </div>
                {timeError && <div className="text-acc/60 mt-4">Time: 24h, e.g. 0930 or 21:15.</div>}
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => (
                  <EntryRow
                    key={e.id}
                    entry={e}
                    now={now}
                    showDate={false}
                    expanded={expandedId === `d:${e.id}`}
                    onToggle={() => setExpandedId(expandedId === `d:${e.id}` ? null : `d:${e.id}`)}
                    onStatus={s => { setStatus(e, s); setExpandedId(null) }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {visibleUpcoming.length > 0 && (
          <div className="space-y-1">
            {visibleUpcoming.map(entry => (
              <EntryRow
                key={entry.id}
                entry={entry}
                now={now}
                showDate
                expanded={expandedId === `u:${entry.id}`}
                onToggle={() => setExpandedId(expandedId === `u:${entry.id}` ? null : `u:${entry.id}`)}
                onStatus={s => { setStatus(entry, s); setExpandedId(null) }}
              />
            ))}
            {moreCount > 0 && <div className="text-acc/40">+{moreCount} more</div>}
          </div>
        )}

        {visibleUpcoming.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}
      </div>
    </Block>
  )
}

function EntryRow({
  entry,
  now,
  showDate,
  expanded,
  onToggle,
  onStatus,
}: {
  entry: CalendarEntry
  now: number
  showDate: boolean
  expanded: boolean
  onToggle: () => void
  onStatus: (s: 'done' | 'cancelled' | 'open') => void
}) {
  const target = entryTimestamp(entry.date, entry.time)
  const isDone = entry.status === 'done'
  const isOverdue = !isDone && entry.time !== null && target < now
  const isSoon = !isDone && entry.time !== null && target >= now && target - now <= 60 * 60_000

  return (
    <div>
      <button
        onClick={onToggle}
        className={cn('flex flex-wrap justify-between gap-x-16 w-full text-left', isDone && 'opacity-40 line-through')}
      >
        <span className="text-acc whitespace-nowrap tabular-nums">
          {showDate && (
            <>
              <span className="tablet:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
              <span className="hidden tablet:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
            </>
          )}
          {entry.time && (
            <span className={cn(showDate && 'ml-8', !isSoon && !isOverdue && 'opacity-60')}>
              {formatMilTime(entry.time)}
            </span>
          )}
          {!showDate && !entry.time && <span className="opacity-60">All day</span>}
        </span>
        <span className="text-acc text-right break-words min-w-0">{entry.text}</span>
      </button>
      {expanded && (
        <div className="flex flex-wrap justify-between gap-x-16 text-acc/40 tabular-nums mt-2 mb-4">
          <span>
            {entryRef(entry.id)} · {entry.type.toUpperCase()}
            {entry.time && !isDone && ` · ${formatCountdown(target, now)}`}
          </span>
          <span className="flex gap-16">
            {isDone ? (
              <button className="hover:text-acc transition-opacity" onClick={() => onStatus('open')}>Reopen</button>
            ) : (
              <>
                <button className="hover:text-acc transition-opacity" onClick={() => onStatus('done')}>Done</button>
                <button className="hover:text-acc transition-opacity" onClick={() => onStatus('cancelled')}>Scrub</button>
              </>
            )}
          </span>
        </div>
      )}
    </div>
  )
}
