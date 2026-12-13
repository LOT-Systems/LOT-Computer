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
import { CalendarAlertToast } from '#client/components/CalendarAlertToast'
import { useCreateLog, useLogs } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  CAL_EVENTS,
  ENTRY_TYPES,
  PRECEDENCE,
  buildEntries,
  computeDueAlerts,
  entryDueAt,
  firedAlertKeys,
  formatCountdown,
  getMonthWeeks,
  isOverdue,
  isValidTime,
  type CalendarAlert,
  type CalendarEntry,
  type EntryType,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const TICK_MS = 20_000
const UPCOMING_LIMIT = 10
const FIRED_STORAGE_KEY = 'lot_cal_alerts_fired'

/** Locally fired alert keys — guards against double fire before the log round-trips. */
function loadLocalFired(): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function saveLocalFired(set: Set<string>) {
  try {
    localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(Array.from(set).slice(-200)))
  } catch {}
}

function notifySystem(alert: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    new Notification(`▲ ${PRECEDENCE[alert.stage]} // CAL-ALERT ${alert.stage}`, {
      body: `${alert.entry.type.toUpperCase()} — ${alert.entry.text}`,
      tag: alert.key,
    })
  } catch {}
}

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [activeEntryId, setActiveEntryId] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())
  const [alerts, setAlerts] = React.useState<CalendarAlert[]>([])
  const [notifyPerm, setNotifyPerm] = React.useState<string>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  )
  const localFired = React.useRef<Set<string>>(loadLocalFired())

  // Clock — drives countdowns + the alert scheduler.
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), TICK_MS)
    const onVisible = () => { if (!document.hidden) setNow(Date.now()) }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const refresh = React.useCallback(() => queryClient.refetchQueries(['/api/logs']), [queryClient])

  const entries = React.useMemo(() => buildEntries(logs), [logs])
  const openEntries = React.useMemo(() => entries.filter(e => e.status === 'open'), [entries])

  const today = dayjs(now).format('YYYY-MM-DD')

  const upcomingEntries = React.useMemo(
    () => openEntries.filter(e => e.date >= today).slice(0, UPCOMING_LIMIT),
    [openEntries, today]
  )

  const nextEntry = React.useMemo(
    () => upcomingEntries.find(e => !isOverdue(e, now)) ?? null,
    [upcomingEntries, now]
  )

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter(e => e.date === selectedDate && e.status !== 'void') : []),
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

  // Alert scheduler — fires once per entry+stage, recorded to the Log.
  React.useEffect(() => {
    if (document.hidden) return
    const fired = firedAlertKeys(logs)
    localFired.current.forEach(k => fired.add(k))
    const due = computeDueAlerts(entries, now, fired)
    if (due.length === 0) return

    due.forEach(a => {
      localFired.current.add(a.key)
      notifySystem(a)
      createLog({
        text: `[CAL-ALERT] ${PRECEDENCE[a.stage]} ${a.stage}: ${a.entry.type} — ${a.entry.text}`,
        event: CAL_EVENTS.alert,
        metadata: {
          entryId: a.entry.id,
          alertKey: a.key,
          stage: a.stage,
          precedence: PRECEDENCE[a.stage],
          entryType: a.entry.type,
          text: a.entry.text,
          date: a.entry.date,
          time: a.entry.time,
        },
      })
    })
    saveLocalFired(localFired.current)
    setAlerts(prev => {
      // A newer stage for the same entry supersedes the older one.
      const ids = new Set(due.map(a => a.entry.id))
      return [...due, ...prev.filter(p => !ids.has(p.entry.id))]
    })
  }, [entries, logs, now, createLog])

  // Drop toasts whose entry was completed/voided elsewhere.
  React.useEffect(() => {
    const open = new Set(openEntries.map(e => e.id))
    setAlerts(prev => {
      const next = prev.filter(a => open.has(a.entry.id))
      return next.length === prev.length ? prev : next
    })
  }, [openEntries])

  const handleAck = (key: string) => setAlerts(prev => prev.filter(a => a.key !== key))

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
    if (selectedDate === key) setIsAddingEntry(false)
  }

  const handleAddEntry = () => {
    const text = entryText.trim()
    if (!selectedDate || !text) return
    const time = isValidTime(entryTime) ? entryTime : null
    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')

    createLog({
      text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
      event: CAL_EVENTS.entry,
      metadata: { date: selectedDate, time, text, entryType },
    }, {
      onSuccess: () => {
        refresh()
        try { recordCalendarSignal(entryType, selectedDate) } catch (_) {}
      },
    })

    setEntryText('')
    setEntryTime('')
    setIsAddingEntry(false)
  }

  const handleResolve = (entry: CalendarEntry, action: 'complete' | 'cancel') => {
    const verb = action === 'complete' ? 'DONE' : 'VOID'
    createLog({
      text: `[SCHEDULE] ${verb}: ${entry.type} — ${entry.text}`,
      event: action === 'complete' ? CAL_EVENTS.complete : CAL_EVENTS.cancel,
      metadata: {
        entryId: entry.id,
        entryType: entry.type,
        text: entry.text,
        date: entry.date,
        time: entry.time,
      },
    }, { onSuccess: refresh })
    setActiveEntryId(null)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs().startOf('month'))
    setIsCalendarOpen(!isCalendarOpen)
  }

  const handleArmAlerts = () => {
    try {
      Notification.requestPermission().then(p => setNotifyPerm(p))
    } catch {}
  }

  const renderEntryRow = (entry: CalendarEntry, showDate: boolean) => {
    const overdue = isOverdue(entry, now)
    const isActive = activeEntryId === entry.id
    const done = entry.status === 'done'
    return (
      <div key={entry.id}>
        <button
          className="w-full flex justify-between gap-16 text-left"
          onClick={() => setActiveEntryId(isActive ? null : entry.id)}
        >
          <span className={cn('whitespace-nowrap', done ? 'text-acc/40' : 'text-acc')}>
            {showDate && dayjs(entry.date).format('dddd, MMMM D, YYYY')}
            {entry.time && <span className="tabular-nums">{showDate ? ' · ' : ''}{entry.time}</span>}
            {!showDate && !entry.time && <span className="text-acc/40">All day</span>}
          </span>
          <span className={cn('text-right', done ? 'text-acc/40 line-through' : 'text-acc')}>
            {entry.text}
          </span>
        </button>
        {(isActive || overdue) && entry.status === 'open' && (
          <div className="flex justify-between gap-16 text-acc/40 mb-4">
            <span className="uppercase tracking-widest">
              {entry.type}
              {overdue ? ' · Overdue' : ` · ${formatCountdown(entryDueAt(entry).valueOf() - now)}`}
            </span>
            <span className="flex gap-8">
              <button className="hover:text-acc transition-opacity" onClick={() => handleResolve(entry, 'complete')}>
                Done
              </button>
              <button className="hover:text-acc transition-opacity" onClick={() => handleResolve(entry, 'cancel')}>
                Void
              </button>
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center justify-between gap-16">
          <Button onClick={handleToggleCalendar}>
            Add date
          </Button>
          {nextEntry && (
            <span className="text-acc/40 uppercase tracking-widest tabular-nums whitespace-nowrap">
              Next {formatCountdown(entryDueAt(nextEntry).valueOf() - now)}
            </span>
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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80',
                        )}
                      >
                        {DAY_LETTERS[di]}{d.date()}
                        {hasEntry && <span className="text-acc/60">·</span>}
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
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddEntry()
                      if (e.key === 'Escape') setIsAddingEntry(false)
                    }}
                    placeholder={`Add ${entryType}...`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={e => setEntryTime(e.target.value)}
                    aria-label="Time (optional)"
                    title="Time (optional) — enables T-15 / T-0 alerts"
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[6.5em] outline-none focus:border-acc/40 tabular-nums"
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">
                  {dayjs(selectedDate).format('dddd, MMMM D')}
                </div>
                <div className="space-y-1">
                  {entriesOnDate.map(e => renderEntryRow(e, false))}
                </div>
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(e => renderEntryRow(e, true))}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        {notifyPerm === 'default' && upcomingEntries.some(e => e.time) && (
          <button
            className="mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
            onClick={handleArmAlerts}
          >
            Arm system alerts
          </button>
        )}
      </div>

      <CalendarAlertToast alerts={alerts} onAck={handleAck} />
    </Block>
  )
}
