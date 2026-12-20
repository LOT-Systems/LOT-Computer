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
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  ENTRY_TYPES,
  buildEntries,
  entryEpoch,
  entryLogText,
  formatCountdown,
  isValidTime,
  localDateKey,
  monthGrid,
  nextTimedEntry,
  upcomingEntries,
  type CalendarEntry,
  type EntryType,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** Ticks every second only while a countdown under 24h is on screen. */
function useNow(fast: boolean): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return
      setNow(Date.now())
    }, fast ? 1000 : 30 * 1000)
    return () => clearInterval(id)
  }, [fast])
  return now
}

function notificationState(): NotificationPermission | 'unsupported' {
  try {
    return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  } catch {
    return 'unsupported'
  }
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs, isLoading, isError } = useCalendar()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [openRow, setOpenRow] = React.useState<string | null>(null)
  const [notifyPerm, setNotifyPerm] = React.useState(notificationState)

  const entries = React.useMemo(() => buildEntries(logs || []), [logs])

  const [fast, setFast] = React.useState(false)
  const now = useNow(fast)
  const today = localDateKey(now)

  const upcoming = React.useMemo(() => upcomingEntries(entries, now), [entries, now])
  const next = React.useMemo(() => nextTimedEntry(entries, now), [entries, now])
  const nextIn = next ? entryEpoch(next) - now : null

  const wantFast = nextIn !== null && nextIn < 24 * 60 * 60 * 1000
  React.useEffect(() => { setFast(wantFast) }, [wantFast])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => { if (e.status === 'scheduled') set.add(e.date) })
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => monthGrid(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const refresh = () => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }

  const handleDateClick = (key: string) => {
    setSelectedDate(selectedDate === key ? null : key)
    setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text || isSaving) return
    const time = isValidTime(entryTime) ? entryTime : null
    const date = selectedDate

    createLog({
      text: entryLogText(entryType, text, date, time),
      event: 'calendar_entry',
      metadata: { date, time, text, entryType },
    }, {
      onSuccess: () => {
        refresh()
        try { recordCalendarSignal(entryType, date) } catch (_) {}
      },
    })

    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const handleStatus = (e: CalendarEntry, status: 'done' | 'cancelled') => {
    createLog({
      text: `[STATUS] ${e.type}: ${e.text} — ${status.toUpperCase()}`,
      event: 'calendar_status',
      metadata: { refId: e.id, status, date: e.date, time: e.time },
    }, { onSuccess: refresh })
    setOpenRow(null)
  }

  const handleArm = async () => {
    try {
      if (typeof Notification === 'undefined') return
      const p = await Notification.requestPermission()
      setNotifyPerm(p)
    } catch { /* unsupported */ }
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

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
                aria-label="Previous month"
              >
                {'<—'}
              </button>
              <span className="text-acc">
                {viewMonth.format('MMMM, YYYY')}
              </span>
              <button
                className="text-acc/40 hover:text-acc transition-opacity"
                onClick={() => setViewMonth(viewMonth.add(1, 'month'))}
                aria-label="Next month"
              >
                {'—>'}
              </button>
            </div>

            <div>
              {/* Narrow screens: letters move to a header row so the grid fits */}
              <div className="flex phone:hidden text-acc/30">
                {DAY_LETTERS.map((l, i) => (
                  <span key={i} className="min-w-[1.9em]">{l}</span>
                ))}
              </div>
              {weeks.map((week, wi) => (
                <div key={wi} className="flex">
                  {week.map((key, di) => {
                    const isToday = key === today
                    const isCurrentMonth = Number(key.slice(5, 7)) - 1 === viewMonth.month()
                    const isSelected = key === selectedDate
                    const hasEntry = datesWithEntries.has(key)

                    return (
                      <button
                        key={key}
                        onClick={() => handleDateClick(key)}
                        className={cn(
                          'py-2 transition-opacity whitespace-nowrap min-w-[1.9em] phone:min-w-[2.5em] text-left tabular-nums',
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && !hasEntry && 'text-acc/40',
                          isCurrentMonth && !isToday && hasEntry && 'text-acc/70',
                          isToday && 'text-acc font-bold',
                        )}
                      >
                        <span className="hidden phone:inline">{DAY_LETTERS[di]}</span>{Number(key.slice(8))}
                      </button>
                    )
                  })}

                  {wi === 0 && (
                    <div className="hidden phone:flex items-center ml-4 whitespace-nowrap">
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
                className="phone:hidden mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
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
                <div className="flex flex-wrap gap-8 items-center">
                  <input
                    type="text"
                    value={entryText}
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={200}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 basis-full phone:basis-0 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={e => setEntryTime(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    aria-label="Time (optional)"
                    title="Time (optional) — timed entries get T-15 and T-0 alerts"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[6.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving}>Add</Button>
                </div>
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
                    className={cn('mb-1 tabular-nums', e.status === 'scheduled' ? 'text-acc/80' : 'text-acc/30 line-through')}
                  >
                    {e.time && <span className="text-acc/40 mr-8">{e.time}</span>}
                    {e.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isError && !logs && (
          <div className="text-acc/40">Calendar offline. Retrying.</div>
        )}

        {upcoming.length > 0 && (
          <div>
            {upcoming.map(entry => {
              const isOpen = openRow === entry.id
              const isNext = next?.id === entry.id
              return (
                <div key={entry.id} className="mb-1">
                  <button
                    className="w-full flex flex-wrap justify-between gap-x-16 text-left text-acc"
                    onClick={() => setOpenRow(isOpen ? null : entry.id)}
                  >
                    <span className="whitespace-nowrap tabular-nums">
                      <span className="phone:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
                      <span className="hidden phone:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
                      {entry.time && <span className="text-acc/60"> {entry.time}</span>}
                    </span>
                    <span className="text-right break-words min-w-0">
                      {entry.text}
                    </span>
                  </button>
                  {(isOpen || isNext) && (
                    <div className="flex justify-between gap-16 text-acc/40 tabular-nums">
                      <span>
                        {isNext && nextIn !== null ? formatCountdown(entryEpoch(entry), now) : ''}
                      </span>
                      {isOpen && (
                        <span className="flex gap-16">
                          <button className="hover:text-acc transition-opacity" onClick={() => handleStatus(entry, 'done')}>
                            Done
                          </button>
                          <button className="hover:text-acc transition-opacity" onClick={() => handleStatus(entry, 'cancelled')}>
                            Cancel
                          </button>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {upcoming.length === 0 && !isCalendarOpen && !isLoading && !isError && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        {next && (notifyPerm === 'default' || notifyPerm === 'denied') && (
          <div className="mt-8 text-acc/30">
            {notifyPerm === 'default' ? (
              <button className="hover:text-acc/60 transition-opacity" onClick={handleArm}>
                Arm background alerts
              </button>
            ) : (
              'Background alerts blocked by browser. In-app alerts active.'
            )}
          </div>
        )}
      </div>
    </Block>
  )
}
