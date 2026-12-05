/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { Block, Button } from '#client/components/ui'
import { useCreateLog, useLogs } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  ENTRY_TYPES,
  buildCalendarState,
  entryStart,
  formatCountdown,
  getMonthGrid,
  isValidTime,
  militaryTime,
  nextTimedEntry,
  toDateKey,
  type CalendarEntry,
  type EntryType,
} from '#client/utils/calendar'
import {
  $calendarAlertsArmed,
  notificationsSupported,
  requestNotificationPermission,
} from '#client/stores/calendarAlerts'
import { useCalendarActions } from './CalendarAlerts'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UPCOMING_LIMIT = 10
/** Show the live countdown line when the next timed entry is within this window. */
const COUNTDOWN_WINDOW_MS = 24 * 60 * 60 * 1000

/** Wall clock that ticks every second only when a countdown under 1h is on screen. */
function useClock(fast: boolean): Date {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), fast ? 1000 : 30_000)
    return () => window.clearInterval(id)
  }, [fast])
  return now
}

function EntryLine({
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
  onStatus: (phase: 'DONE' | 'CANCEL') => void
}) {
  const closed = entry.status !== 'open'
  return (
    <div>
      <button
        className={cn(
          'w-full flex justify-between gap-16 text-left transition-opacity',
          closed ? 'text-acc/30' : 'text-acc hover:opacity-80'
        )}
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="whitespace-nowrap tabular-nums">
          {showDate && <>{dayjs(entry.date).format('ddd, MMM D')} </>}
          <span className={showDate ? 'text-acc/40' : undefined}>{entry.time ?? '—'}</span>
        </span>
        <span className={cn('text-right', entry.status === 'cancel' && 'line-through')}>
          {entry.status === 'done' && '✓ '}
          {entry.text}
        </span>
      </button>
      {isOpen && (
        <div className="flex justify-end gap-16 text-acc/40 mb-4 uppercase tracking-widest">
          <span>{entry.type}</span>
          {entry.status === 'open' ? (
            <>
              <button className="hover:text-acc transition-opacity" onClick={() => onStatus('DONE')}>
                Done
              </button>
              <button className="hover:text-acc transition-opacity" onClick={() => onStatus('CANCEL')}>
                Cancel
              </button>
            </>
          ) : (
            <span>{entry.status === 'done' ? 'Done' : 'Cancelled'}</span>
          )}
        </div>
      )}
    </div>
  )
}

export function CalendarWidget() {
  const { data: logs = [] } = useLogs()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const { setStatus, insertLog } = useCalendarActions()
  const armed = useStore($calendarAlertsArmed)
  const [fastClock, setFastClock] = React.useState(false)
  const now = useClock(fastClock)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => ({ y: now.getFullYear(), m: now.getMonth() }))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [openEntryId, setOpenEntryId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const { entries } = React.useMemo(() => buildCalendarState(logs), [logs])

  const today = toDateKey(now)

  const upcomingEntries = React.useMemo(
    () => entries.filter((e) => e.date >= today && e.status === 'open').slice(0, UPCOMING_LIMIT),
    [entries, today]
  )

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const weeks = React.useMemo(() => getMonthGrid(viewMonth.y, viewMonth.m), [viewMonth])

  const next = nextTimedEntry(entries, now)
  const nextStartMs = next ? entryStart(next).getTime() : 0
  const msToNext = next ? nextStartMs - now.getTime() : Infinity
  const showCountdown = next && msToNext <= COUNTDOWN_WINDOW_MS
  const wantFast = msToNext <= 60 * 60 * 1000
  React.useEffect(() => {
    if (wantFast !== fastClock) setFastClock(wantFast)
  }, [wantFast, fastClock])

  const shiftMonth = (delta: number) => {
    setViewMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  const handleDateClick = (key: string) => {
    setError(null)
    setOpenEntryId(null)
    if (selectedDate === key) {
      setSelectedDate(null)
      setIsAddingEntry(false)
    } else {
      setSelectedDate(key)
    }
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text || isSaving) return
    const time = entryTime.trim() || null
    if (time && !isValidTime(time)) {
      setError('Time must be HH:MM (24h).')
      return
    }
    if (time && selectedDate === today && entryStart({ date: selectedDate, time }).getTime() < now.getTime()) {
      setError('That time has already passed today.')
      return
    }
    setError(null)

    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: { date, text, entryType, time },
      },
      {
        onSuccess: (log) => {
          insertLog(log)
          try { recordCalendarSignal(entryType, date) } catch (_) {}
          setEntryText('')
          setEntryTime('')
          setIsAddingEntry(false)
        },
        onError: () => setError('Not saved. Check connection and retry.'),
      }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      setViewMonth({ y: now.getFullYear(), m: now.getMonth() })
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleToggleArmed = async () => {
    if (armed) {
      $calendarAlertsArmed.set(false)
      return
    }
    // Permission prompt must originate from this click.
    await requestNotificationPermission()
    $calendarAlertsArmed.set(true)
  }

  const permission = notificationsSupported() ? Notification.permission : 'unsupported'

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center gap-16">
          <Button onClick={handleToggleCalendar}>{isCalendarOpen ? 'Close' : 'Add date'}</Button>
          <button
            className={cn('transition-opacity', armed ? 'text-acc' : 'text-acc/40 hover:text-acc/60')}
            onClick={handleToggleArmed}
            title={
              armed && permission === 'denied'
                ? 'Sound on. System notifications blocked by the browser.'
                : 'Sound + system notifications for upcoming entries'
            }
          >
            Alerts {armed ? 'On' : 'Off'}
          </button>
        </div>

        {showCountdown && next && (
          <div className="mb-16 flex justify-between gap-16 tabular-nums">
            <span className="text-acc uppercase tracking-widest">
              {formatCountdown(nextStartMs, now.getTime())}
            </span>
            <span className="text-acc/60 text-right truncate">
              {militaryTime(next.time)} · {next.text}
            </span>
          </div>
        )}

        {isCalendarOpen && (
          <div className="mb-16">
            <div className="flex items-center gap-8 mb-8">
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                {'<—'}
              </button>
              <span className="text-acc">{dayjs(new Date(viewMonth.y, viewMonth.m, 1)).format('MMMM, YYYY')}</span>
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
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
                    const isCurrentMonth = d.getMonth() === viewMonth.m
                    const isSelected = key === selectedDate
                    const hasEntry = datesWithEntries.has(key)

                    return (
                      <button
                        key={key}
                        onClick={() => handleDateClick(key)}
                        aria-label={dayjs(d).format('dddd, MMMM D, YYYY')}
                        aria-pressed={isSelected}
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
                        {hasEntry ? '·' : ''}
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
                    type="time"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    aria-label="Time (optional)"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 outline-none focus:border-acc/40 tabular-nums"
                  />
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>{isSaving ? '...' : 'Add'}</Button>
                </div>
                <div className="text-acc/30 mt-4">
                  {entryTime ? `Alert at T-15 and T-0.` : `No time: one alert on the day, 08:00.`}
                </div>
              </div>
            )}

            {error && <div className="text-acc mt-8">{error}</div>}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map((e) => (
                  <EntryLine
                    key={e.id}
                    entry={e}
                    showDate={false}
                    isOpen={openEntryId === e.id}
                    onToggle={() => setOpenEntryId(openEntryId === e.id ? null : e.id)}
                    onStatus={(phase) => setStatus(e, phase)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map((entry) => (
              <EntryLine
                key={entry.id}
                entry={entry}
                showDate
                isOpen={openEntryId === entry.id}
                onToggle={() => setOpenEntryId(openEntryId === entry.id ? null : entry.id)}
                onStatus={(phase) => setStatus(entry, phase)}
              />
            ))}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && <div className="text-acc/40">No upcoming dates.</div>}
      </div>
    </Block>
  )
}
