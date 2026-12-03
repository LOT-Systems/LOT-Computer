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
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  ENTRY_TYPES,
  buildEntries,
  entryStart,
  formatCountdown,
  getMonthGrid,
  localDateKey,
  nextEntry,
  overdue,
  parseTimeInput,
  upcoming,
  type CalendarEntry,
  type EntryType,
  type UpdateAction,
} from '#client/utils/calendar'
import { armAlerts, setAlertsArmed, useAlertsArmed } from './CalendarAlerts'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UPCOMING_LIMIT = 10

/** Ticks while the page is visible. */
function useNow(intervalMs: number): Date {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(new Date())
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const armed = useAlertsArmed()
  // Minute resolution is enough for list state; the countdown ticks on its own.
  const now = useNow(60_000)

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [openRowId, setOpenRowId] = React.useState<string | null>(null)
  // Optimistic status overrides until the refetched ledger confirms them
  const [pending, setPending] = React.useState<Record<string, UpdateAction>>({})

  const entries = React.useMemo(() => {
    const built = buildEntries(logs)
    if (Object.keys(pending).length === 0) return built
    return built.map(e => {
      const a = pending[e.id]
      if (!a) return e
      return { ...e, status: a === 'done' ? 'done' : a === 'drop' ? 'dropped' : 'active' } as CalendarEntry
    })
  }, [logs, pending])

  // Day-level derivations only need to change when the date does.
  const todayKey = localDateKey(now)
  const upcomingEntries = React.useMemo(
    () => upcoming(entries, new Date()).slice(0, UPCOMING_LIMIT),
    [entries, todayKey]
  )
  const overdueEntries = React.useMemo(() => overdue(entries, new Date()), [entries, todayKey])
  const next = React.useMemo(() => nextEntry(entries, now), [entries, now])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => e.status === 'active' && set.add(e.date))
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthGrid(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const parsedTime = parseTimeInput(entryTime)
  const timeInvalid = parsedTime === undefined

  const refetch = () => queryClient.invalidateQueries(['/api/logs'])

  const handleDateClick = (key: string) => {
    setSelectedDate(selectedDate === key ? null : key)
    setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text || timeInvalid || isSaving) return
    const time = parsedTime ?? null
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` · ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: { date: selectedDate, time, text, entryType },
      },
      {
        onSuccess: () => {
          refetch()
          try { recordCalendarSignal(entryType, selectedDate) } catch (_) {}
        },
      }
    )

    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const handleUpdate = (entry: CalendarEntry, action: UpdateAction) => {
    setPending(p => ({ ...p, [entry.id]: action }))
    setOpenRowId(null)
    const verb = action === 'done' ? 'DONE' : action === 'drop' ? 'DROPPED' : 'RESTORED'
    createLog(
      {
        text: `[CAL] ${verb} · ${entry.type.toUpperCase()}: ${entry.text}`,
        event: 'calendar_update',
        metadata: {
          refId: entry.id,
          action,
          date: entry.date,
          time: entry.time,
          text: entry.text,
          entryType: entry.type,
        },
      },
      {
        onSettled: () => {
          refetch().finally(() =>
            setPending(p => {
              const { [entry.id]: _, ...rest } = p
              return rest
            })
          )
        },
      }
    )
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleToggleAlerts = () => {
    if (armed) setAlertsArmed(false)
    else armAlerts()
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full min-w-0">
        <div className="mb-16">
          <Button onClick={handleToggleCalendar}>Add date</Button>
        </div>

        {next && (
          <div className="flex justify-between gap-16 mb-16">
            <span className="text-acc/40 tabular-nums whitespace-nowrap">
              {next.time ? (
                <Countdown target={entryStart(next).getTime()} />
              ) : (
                `T-${dayjs(next.date).diff(dayjs(todayKey), 'day')}D`
              )}
            </span>
            <span className="text-acc/60 text-right truncate min-w-0">{next.text}</span>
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
                    const key = localDateKey(d)
                    const isToday = key === todayKey
                    const isCurrentMonth = d.getMonth() === viewMonth.month()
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
                        {DAY_LETTERS[di]}{d.getDate()}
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
                    onChange={e => setEntryText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddEntry() }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={200}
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
                    aria-label="Time, 24h, optional"
                    aria-invalid={timeInvalid}
                    maxLength={5}
                    className={cn(
                      'bg-transparent border text-acc px-4 py-2 w-[4.5em] tabular-nums outline-none',
                      timeInvalid ? 'border-acc/60 line-through' : 'border-acc/20 focus:border-acc/40'
                    )}
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving || timeInvalid}>Add</Button>
                </div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => (
                  <EntryRow
                    key={e.id}
                    entry={e}
                    lead={e.time ?? '—'}
                    isOpen={openRowId === e.id}
                    onToggle={() => setOpenRowId(openRowId === e.id ? null : e.id)}
                    onUpdate={a => handleUpdate(e, a)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {overdueEntries.length > 0 && (
          <div className="space-y-1 mb-8">
            {overdueEntries.map(e => (
              <EntryRow
                key={e.id}
                entry={e}
                lead={`OVERDUE · ${dayjs(e.date).format('MMM D')}`}
                isOpen={openRowId === e.id}
                onToggle={() => setOpenRowId(openRowId === e.id ? null : e.id)}
                onUpdate={a => handleUpdate(e, a)}
              />
            ))}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(e => (
              <EntryRow
                key={e.id}
                entry={e}
                lead={`${dayjs(e.date).format('dddd, MMMM D, YYYY')}${e.time ? ` · ${e.time}` : ''}`}
                isOpen={openRowId === e.id}
                onToggle={() => setOpenRowId(openRowId === e.id ? null : e.id)}
                onUpdate={a => handleUpdate(e, a)}
              />
            ))}
          </div>
        )}

        {upcomingEntries.length === 0 && overdueEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        <div className="mt-16">
          <button
            className="text-acc/30 hover:text-acc/60 transition-opacity"
            onClick={handleToggleAlerts}
          >
            Alerts: {armed ? 'Armed' : 'Silent'}
          </button>
        </div>
      </div>
    </Block>
  )
}

function Countdown({ target }: { target: number }) {
  const now = useNow(1000)
  const ms = target - now.getTime()
  return <>{ms > 0 ? formatCountdown(ms) : 'T-0'}</>
}

function EntryRow({
  entry,
  lead,
  isOpen,
  onToggle,
  onUpdate,
}: {
  entry: CalendarEntry
  lead: string
  isOpen: boolean
  onToggle: () => void
  onUpdate: (a: UpdateAction) => void
}) {
  const closed = entry.status !== 'active'
  return (
    <div>
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex justify-between gap-16 text-left transition-opacity',
          closed ? 'text-acc/30 line-through' : 'text-acc hover:opacity-80'
        )}
      >
        <span className="tabular-nums shrink-0 max-w-[60%]">{lead}</span>
        <span className="text-right break-words min-w-0">{entry.text}</span>
      </button>
      {isOpen && (
        <div className="flex gap-16 justify-end text-acc/40 mt-2 mb-4">
          {closed ? (
            <button className="hover:text-acc transition-opacity" onClick={() => onUpdate('restore')}>
              Restore
            </button>
          ) : (
            <>
              <button className="hover:text-acc transition-opacity" onClick={() => onUpdate('done')}>
                Done
              </button>
              <button className="hover:text-acc transition-opacity" onClick={() => onUpdate('drop')}>
                Drop
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
