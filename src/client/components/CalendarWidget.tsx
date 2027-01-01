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
  notificationsBlocked,
  notificationsSupported,
  systemAlertsActive,
  toggleCalendarSystemAlerts,
} from '#client/stores/calendar'
import {
  CalendarEntry,
  DEFAULT_LEAD,
  ENTRY_TYPES,
  EntryType,
  LEADS,
  REPEATS,
  Repeat,
  TYPE_CODE,
  buildEntries,
  buildRuns,
  formatElapsed,
  formatOverdue,
  formatTMinus,
  getActiveRun,
  getMonthGrid,
  getNextEvent,
  getOverdue,
  getUpcoming,
  isValidTime,
  leadLabel,
  localDayKey,
  parseLocal,
  resolveStopAt,
  toDateKey,
  trackedMs,
  trackedThisWeek,
  trackedToday,
  yearSuffix,
} from '#client/utils/calendar'
import { EntryPatch, useEditEntry, useEditSeries, useEndSeries, useSetEntryStatus, useTrackTime } from './CalendarAlerts'

const INPUT_CLS =
  'bg-transparent border border-acc/20 text-acc px-4 py-2 outline-none focus:border-acc/40 tabular-nums'

/** Early alert before a timed entry. T-0 = only at the time itself. */
function LeadPicker({ value, onChange }: { value: number; onChange: (lead: number) => void }) {
  return (
    <div className="flex flex-wrap gap-8 mt-8 tabular-nums" role="group" aria-label="Alert">
      <span className="text-acc/40">Alert</span>
      {LEADS.map((lead) => (
        <button
          key={lead}
          onClick={() => onChange(lead)}
          aria-pressed={value === lead}
          title={lead ? `${lead} minutes before, and at the time` : 'At the time only'}
          className={cn('transition-opacity', value === lead ? 'text-acc' : 'text-acc/40 hover:text-acc/60')}
        >
          {leadLabel(lead)}
        </button>
      ))}
    </div>
  )
}

/** Inline amend form — text, date, optional time. Minimal: one row + Save / Back. */
function EditForm({
  entry,
  onSave,
  onClose,
}: {
  entry: CalendarEntry
  onSave: (patch: EntryPatch, wholeSeries: boolean) => Promise<void>
  onClose: () => void
}) {
  const [text, setText] = React.useState(entry.text)
  const [date, setDate] = React.useState(entry.date)
  const [time, setTime] = React.useState(entry.time || '')
  const [lead, setLead] = React.useState(entry.lead)
  const [wholeSeries, setWholeSeries] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const save = () => {
    const t = text.trim()
    const tm = time.trim()
    if (!t || saving) return
    if (tm && !isValidTime(tm)) return setError('Time must be HH:MM')
    if (!parseLocal(date, tm || null)) return setError('Invalid date')
    const sameDate = wholeSeries || date === entry.date // a series edit has no date
    if (t === entry.text && sameDate && (tm || null) === entry.time && (!tm || lead === entry.lead)) return onClose()
    setSaving(true)
    setError(null)
    onSave({ text: t, date, time: tm || null, lead }, wholeSeries)
      .then(onClose)
      .catch(() => {
        setSaving(false)
        setError('Not saved — retry')
      })
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') onClose()
  }

  return (
    <div className="mt-4 mb-8">
      <div className="flex flex-wrap gap-8 items-center">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          maxLength={280}
          aria-label="Entry text"
          className={cn(INPUT_CLS, 'flex-1 min-w-[8em]')}
          autoFocus
        />
        {!wholeSeries && (
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            onKeyDown={onKey}
            aria-label="Date"
            className={cn(INPUT_CLS, 'w-[9.5em]')}
          />
        )}
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          onKeyDown={onKey}
          aria-label="Time (optional)"
          className={cn(INPUT_CLS, 'w-[6.5em]')}
        />
      </div>
      {time && <LeadPicker value={lead} onChange={setLead} />}
      {entry.repeat && (
        <div className="flex gap-8 mt-8">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              onClick={() => setWholeSeries(v)}
              aria-pressed={wholeSeries === v}
              className={cn('transition-opacity', wholeSeries === v ? 'text-acc' : 'text-acc/40 hover:text-acc/60')}
            >
              {v ? 'This and later' : 'This day'}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-16 mt-8 text-acc/40">
        <button
          className="text-acc hover:opacity-60 transition-opacity disabled:opacity-40"
          onClick={save}
          disabled={saving || !text.trim()}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button className="hover:text-acc transition-opacity" onClick={onClose}>
          Back
        </button>
        {error && <span className="text-acc/60">{error}</span>}
      </div>
    </div>
  )
}

/** Rows shown before the rest folds into "+N more". */
const UPCOMING_SHOWN = 10
const OVERDUE_SHOWN = 5

/** Says how many rows a list leaves out, and unfolds them. */
function MoreButton({ hidden, isOpen, onToggle }: { hidden: number; isOpen: boolean; onToggle: () => void }) {
  if (hidden <= 0) return null
  return (
    <button className="block text-acc/40 hover:text-acc transition-opacity tabular-nums" onClick={onToggle} aria-expanded={isOpen}>
      {isOpen ? 'Show less' : `+${hidden} more`}
    </button>
  )
}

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
  overdueSince,
  tracked,
  isRunning,
  isOpen,
  onToggle,
  onStart,
  onStatus,
  onEdit,
  onEndSeries,
}: {
  entry: CalendarEntry
  showDate: boolean
  /** T+ readout for overdue rows (already formatted). */
  overdueSince?: string
  /** Total tracked ms for this entry. */
  tracked: number
  isRunning: boolean
  isOpen: boolean
  onToggle: () => void
  onStart: () => Promise<void>
  onStatus: (s: 'done' | 'cancelled' | 'open') => Promise<void>
  onEdit: (patch: EntryPatch, wholeSeries: boolean) => Promise<void>
  onEndSeries: () => Promise<void>
}) {
  const [editing, setEditing] = React.useState(false)
  const [confirmEnd, setConfirmEnd] = React.useState(false)
  const [saveState, setSaveState] = React.useState<'idle' | 'saving' | 'failed'>('idle')
  React.useEffect(() => {
    if (isOpen) return
    setEditing(false)
    setConfirmEnd(false)
    setSaveState((s) => (s === 'failed' ? 'idle' : s))
  }, [isOpen])
  const run = (action: () => Promise<void>) => {
    if (saveState === 'saving') return
    setSaveState('saving')
    action().then(
      () => setSaveState('idle'),
      () => setSaveState('failed')
    )
  }
  const closed = entry.status !== 'open'
  const time = entry.time ? ` · ${entry.time}` : ''
  const shortDate = dayjs(entry.date).format('ddd, MMM D')
  const when = overdueSince ? (
    `${shortDate}${time} · ${overdueSince}`
  ) : showDate ? (
    <>
      <span className="phone:hidden">{shortDate}{yearSuffix(entry.date, new Date())}</span>
      <span className="hidden phone:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
      {time}
    </>
  ) : (
    entry.time || 'All day'
  )
  return (
    <div>
      <button
        className={cn(
          'flex flex-col phone:flex-row justify-between phone:gap-16 w-full text-left transition-opacity',
          entry.status === 'done' && 'text-acc/40 line-through',
          entry.status === 'cancelled' && 'text-acc/20 line-through',
          !closed && !overdueSince && 'text-acc hover:opacity-60',
          !closed && overdueSince && 'text-acc/60 hover:opacity-60'
        )}
        onClick={onToggle}
      >
        <span className="whitespace-nowrap tabular-nums">{when}</span>
        <span className="phone:text-right break-words min-w-0 max-w-full">{entry.text}</span>
      </button>
      {isOpen && editing && (
        <EditForm entry={entry} onSave={onEdit} onClose={() => setEditing(false)} />
      )}
      {isOpen && !editing && (
        <div className="flex flex-wrap gap-x-16 gap-y-4 mt-4 mb-8 text-acc/40">
          <span className="uppercase tracking-widest">
            {TYPE_CODE[entry.type]}
            {entry.repeat ? ` · ${entry.repeat}` : ''}
            {entry.time && entry.lead !== DEFAULT_LEAD ? ` · ${leadLabel(entry.lead)}` : ''}
            {entry.snoozed ? ' · SNZ' : ''}
            {tracked > 0 && <span className="tabular-nums"> · {formatElapsed(tracked)}</span>}
          </span>
          {!closed && entry.type !== 'note' && !isRunning && (
            <button className="hover:text-acc transition-opacity" onClick={() => run(onStart)}>
              Start
            </button>
          )}
          {!closed && (
            <button className="hover:text-acc transition-opacity" onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
          {!closed && entry.type !== 'note' && (
            <button className="hover:text-acc transition-opacity" onClick={() => run(() => onStatus('done'))}>
              Done
            </button>
          )}
          {!closed && (
            <button className="hover:text-acc transition-opacity" onClick={() => run(() => onStatus('cancelled'))}>
              {entry.repeat ? 'Skip day' : 'Cancel'}
            </button>
          )}
          {!closed && entry.repeat && (
            <button
              className={cn('hover:text-acc transition-opacity', confirmEnd && 'text-acc')}
              onClick={() => (confirmEnd ? run(onEndSeries) : setConfirmEnd(true))}
            >
              {confirmEnd ? 'Confirm end' : 'End series'}
            </button>
          )}
          {closed && (
            <button className="hover:text-acc transition-opacity" onClick={() => run(() => onStatus('open'))}>
              Restore
            </button>
          )}
          {saveState === 'failed' && <span className="text-acc/60">Not saved — retry</span>}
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
  const track = useTrackTime()
  const editEntry = useEditEntry()
  const editSeries = useEditSeries()
  const endSeries = useEndSeries()
  const systemAlerts = useStore($calendarSystemAlerts)
  // The browser's permission is not in the store: read it again once the prompt is answered.
  const [, rereadPermission] = React.useReducer((n: number) => n + 1, 0)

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
  const [entryLead, setEntryLead] = React.useState(DEFAULT_LEAD)
  const [entryRepeat, setEntryRepeat] = React.useState<Repeat | null>(null)
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [showAllUpcoming, setShowAllUpcoming] = React.useState(false)
  const [showAllOverdue, setShowAllOverdue] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const weeks = React.useMemo(
    () => getMonthGrid(viewMonth.year, viewMonth.month),
    [viewMonth]
  )

  // Tick every second only when the next event is within 24h — otherwise 30s.
  const coarseNow = useNow(false)
  // Repeating entries expand to the end of the month in view.
  const coarseDay = localDayKey(coarseNow)
  const gridEnd = toDateKey(weeks[weeks.length - 1][6])
  const entries = React.useMemo(
    () => buildEntries(calendarLogs || [], new Date(), gridEnd),
    [calendarLogs, coarseDay, gridEnd]
  )
  const nextEvent = React.useMemo(() => getNextEvent(entries, coarseNow), [entries, coarseNow])
  const isSoon = !!nextEvent && (nextEvent.at as number) - coarseNow.getTime() < 24 * 3600 * 1000
  const runs = React.useMemo(() => buildRuns(calendarLogs || []), [calendarLogs])
  const activeRun = getActiveRun(runs)
  const now = useNow(isSoon || !!activeRun)
  const todayMs = trackedToday(runs, now)
  const weekMs = trackedThisWeek(runs, now)
  const rowProps = (e: CalendarEntry) => ({
    tracked: trackedMs(runs.filter((r) => r.entryId === e.id), now.getTime()),
    isRunning: activeRun?.entryId === e.id,
    isOpen: expandedId === e.id,
    onToggle: () => setExpandedId(expandedId === e.id ? null : e.id),
    onStart: () => track.start(e),
    onStatus: (s: 'done' | 'cancelled' | 'open') => setStatus(e, s),
    onEdit: (patch: EntryPatch, wholeSeries: boolean) => (wholeSeries ? editSeries(e, patch) : editEntry(e, patch)),
    onEndSeries: () => endSeries(e),
  })
  const [clockState, setClockState] = React.useState<'idle' | 'saving' | 'failed'>('idle')
  // "Stop at": the end time of a clock that was left running. null = closed.
  const [stopAt, setStopAt] = React.useState<string | null>(null)
  const [stopAtError, setStopAtError] = React.useState(false)
  const activeRunId = activeRun?.id
  React.useEffect(() => {
    setStopAt(null)
    setStopAtError(false)
    setClockState('idle')
  }, [activeRunId])
  const stopClock = (discard: boolean, endedAt?: number) => {
    if (clockState === 'saving') return
    setClockState('saving')
    track.stop(discard, activeRunId, endedAt).then(
      () => setClockState('idle'),
      () => setClockState('failed')
    )
  }
  const stopClockAt = () => {
    if (!activeRun || !stopAt) return
    const end = resolveStopAt(activeRun, stopAt, Date.now())
    setStopAtError(end === null)
    if (end !== null) stopClock(false, end)
  }

  const today = toDateKey(now)
  const upcomingEntries = React.useMemo(() => getUpcoming(entries, now, Infinity), [entries, now])
  const overdueEntries = React.useMemo(() => getOverdue(entries, now, Infinity), [entries, now])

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

  const shiftMonth = (delta: number) =>
    setViewMonth(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const handleDateClick = (key: string) => {
    setSelectedDate(selectedDate === key ? null : key)
    setFormError(null)
  }

  // One key per distinct entry: retrying a save whose reply was lost returns the first row
  // instead of adding the entry twice.
  const entryKey = React.useRef({ content: '', key: '' })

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
    const repeat = entryRepeat
    const lead = entryLead
    const content = JSON.stringify([date, time, text, type, repeat, lead])
    if (entryKey.current.content !== content) {
      entryKey.current = { content, key: `${Date.now()}-${Math.random().toString(36).slice(2)}` }
    }

    createLog(
      {
        text: `[SCHEDULE] ${type}: ${text} (${dateLabel}${time ? ` · ${time}` : ''}${repeat ? ` · ${repeat}` : ''})`,
        event: 'calendar_entry',
        metadata: {
          key: entryKey.current.key,
          date,
          text,
          entryType: type,
          ...(repeat ? { repeat } : {}),
          ...(time && at
            ? { time, at: at.toISOString(), tzOffset: at.getTimezoneOffset(), lead }
            : {}),
        },
      },
      {
        onSuccess: () => {
          entryKey.current = { content: '', key: '' }
          queryClient.invalidateQueries(['/api/calendar'])
          queryClient.invalidateQueries(['/api/logs'])
          try {
            recordCalendarSignal(type, date)
          } catch (_) {}
          setEntryText('')
          setEntryTime('')
          setEntryRepeat(null)
          setEntryLead(DEFAULT_LEAD)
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
          <div className="flex flex-col phone:flex-row justify-between phone:gap-16 mb-16 tabular-nums">
            <span className="text-acc/40 uppercase tracking-widest whitespace-nowrap">
              Next {formatTMinus(nextEvent.at as number, now.getTime())}
            </span>
            <span className="text-acc phone:text-right break-words min-w-0">
              {nextEvent.text}
            </span>
          </div>
        )}

        {activeRun && (
          <div className="mb-16">
            <div className="flex flex-col phone:flex-row justify-between phone:gap-16 tabular-nums">
              <span className="text-acc uppercase tracking-widest whitespace-nowrap">
                On clock {formatElapsed(now.getTime() - activeRun.startedAt)}
              </span>
              <span className="text-acc phone:text-right break-words min-w-0">
                {entries.find((e) => e.id === activeRun.entryId)?.text || activeRun.text}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-16 gap-y-4 mt-4 text-acc/40">
              {stopAt === null ? (
                <>
                  <button className="hover:text-acc transition-opacity" onClick={() => stopClock(false)}>
                    Stop
                  </button>
                  <button
                    className="hover:text-acc transition-opacity"
                    onClick={() => setStopAt('')}
                    title="Forgot to stop? Enter when you finished"
                  >
                    Stop at
                  </button>
                  <button className="hover:text-acc transition-opacity" onClick={() => stopClock(true)}>
                    Discard
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="time"
                    value={stopAt}
                    onChange={(e) => {
                      setStopAt(e.target.value)
                      setStopAtError(false)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') stopClockAt()
                      if (e.key === 'Escape') setStopAt(null)
                    }}
                    aria-label="Stopped at"
                    className={cn(INPUT_CLS, 'w-[6.5em]')}
                    autoFocus
                  />
                  <button
                    className="text-acc hover:opacity-60 transition-opacity disabled:opacity-40"
                    onClick={stopClockAt}
                    disabled={!stopAt || clockState === 'saving'}
                  >
                    Save
                  </button>
                  <button
                    className="hover:text-acc transition-opacity"
                    onClick={() => {
                      setStopAt(null)
                      setStopAtError(false)
                    }}
                  >
                    Back
                  </button>
                  {stopAtError && (
                    <span className="text-acc/60 tabular-nums">
                      Outside {dayjs(activeRun.startedAt).format('HH:mm')} – now
                    </span>
                  )}
                </>
              )}
              {clockState === 'failed' && <span className="text-acc/60">Not saved — retry</span>}
            </div>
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
              {/* Phones: letters move to a header row so seven days fit the column */}
              <div className="flex phone:hidden text-acc/20" aria-hidden="true">
                {DAY_LETTERS.map((l, i) => (
                  <span key={i} className="flex-1 min-w-0 px-0.5">
                    {l}
                  </span>
                ))}
              </div>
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
                          'flex-1 min-w-0 phone:flex-none phone:min-w-[2.5em] text-left',
                          isToday && 'font-bold',
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && 'text-acc/40',
                          isToday && 'text-acc',
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80'
                        )}
                      >
                        <span className="hidden phone:inline">{DAY_LETTERS[di]}</span>
                        {d.getDate()}
                      </button>
                    )
                  })}

                  {wi === 0 && (
                    <div className="text-acc/30 hidden phone:flex items-center ml-4 whitespace-nowrap">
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
                className="phone:hidden mt-8 text-acc/40 hover:text-acc/60 transition-opacity"
                onClick={() => setIsAddingEntry(true)}
              >
                Note / Task / Call
              </button>
            )}

            {isAddingEntry && selectedDate && (
              <div className="mt-8">
                <div className="flex flex-wrap gap-8 mb-8">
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
                <div className="flex flex-wrap phone:flex-nowrap gap-8 items-center">
                  <input
                    type="text"
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-full phone:w-auto phone:flex-1 min-w-0 outline-none focus:border-acc/40"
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
                    title="Time (optional) — alerts at the time, and before it if set"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[6.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving || !entryText.trim()}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-8 mt-8">
                  {[null, ...REPEATS].map((r) => (
                    <button
                      key={r || 'once'}
                      onClick={() => setEntryRepeat(r)}
                      aria-pressed={entryRepeat === r}
                      className={cn(
                        'transition-opacity capitalize',
                        entryRepeat === r ? 'text-acc' : 'text-acc/40 hover:text-acc/60'
                      )}
                    >
                      {r || 'once'}
                    </button>
                  ))}
                </div>
                {entryTime && <LeadPicker value={entryLead} onChange={setEntryLead} />}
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
                      {...rowProps(e)}
                    />
                  ))}
                </div>
              </div>
            )}

            {notificationsSupported() && (
              <div className="mt-16">
                <button
                  className="text-acc/40 hover:text-acc transition-opacity"
                  onClick={() => toggleCalendarSystemAlerts().then(rereadPermission)}
                >
                  System alerts: {notificationsBlocked() ? 'Blocked by browser' : systemAlertsActive(systemAlerts) ? 'On' : 'Off'}
                </button>
              </div>
            )}
          </div>
        )}

        {overdueEntries.length > 0 && (
          <div className="mb-16">
            <div className="text-acc/40 uppercase tracking-widest mb-4">Overdue</div>
            <div className="space-y-1">
              {/* Oldest first; folded, the most recent stay in view. */}
              <MoreButton
                hidden={overdueEntries.length - OVERDUE_SHOWN}
                isOpen={showAllOverdue}
                onToggle={() => setShowAllOverdue(!showAllOverdue)}
              />
              {overdueEntries.slice(showAllOverdue ? 0 : -OVERDUE_SHOWN).map((entry) => (
                <EntryRow
                  key={entry.id}
                  entry={entry}
                  showDate
                  overdueSince={formatOverdue(entry, now)}
                  {...rowProps(entry)}
                />
              ))}
            </div>
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.slice(0, showAllUpcoming ? undefined : UPCOMING_SHOWN).map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                showDate
                {...rowProps(entry)}
              />
            ))}
            <MoreButton
              hidden={upcomingEntries.length - UPCOMING_SHOWN}
              isOpen={showAllUpcoming}
              onToggle={() => setShowAllUpcoming(!showAllUpcoming)}
            />
          </div>
        )}

        {weekMs >= 1000 && (
          <div className="mt-16 text-acc/40 tabular-nums">
            {todayMs >= 1000 && (
              <div className="flex justify-between gap-16">
                <span>Tracked today</span>
                <span>{formatElapsed(todayMs)}</span>
              </div>
            )}
            {/* Only once it says more than today's line. */}
            {weekMs - todayMs >= 1000 && (
              <div className="flex justify-between gap-16">
                <span>This week</span>
                <span>{formatElapsed(weekMs)}</span>
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length === 0 && overdueEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">
            {isLoading ? 'Loading...' : isError ? 'Calendar offline.' : 'No upcoming dates.'}
          </div>
        )}
      </div>
    </Block>
  )
}
