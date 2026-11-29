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
import { useCalendarLogs, useCreateLog } from '#client/queries'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal, recordSignal } from '#client/stores/intentionEngine'
import {
  DAY_LETTERS,
  ENTRY_TYPES,
  alertHeadline,
  alertLogText,
  buildEntries,
  countdown,
  designator,
  dueAlerts,
  entryLogText,
  firedAlertKeys,
  getMonthWeeks,
  isOverdue,
  isUpcoming,
  msUntilNextBoundary,
  normalizeTime,
  toDTG,
  type CalendarEntry,
  type CalendarLog,
  type DueAlert,
  type EntryType,
} from '#client/utils/calendar'

const FIRED_KEY = 'lot.calendar.fired.v1'
const NOTIFY_KEY = 'lot.calendar.notify.v1'
const ACK_KEY = 'lot.calendar.ack.v1'
const OVERDUE_WINDOW_DAYS = 14
const UPCOMING_LIMIT = 10

// ─── Per-device persistence (best-effort; Log is the source of truth) ────────

function readFired(): Set<string> {
  try {
    const raw = window.localStorage.getItem(FIRED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function writeFired(keys: Set<string>) {
  try {
    // keep the most recent 300 keys — enough for months of alerts
    window.localStorage.setItem(FIRED_KEY, JSON.stringify(Array.from(keys).slice(-300)))
  } catch {}
}

function readAcked(): Set<string> {
  try {
    const raw = window.localStorage.getItem(ACK_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function writeAcked(keys: Set<string>) {
  try {
    window.localStorage.setItem(ACK_KEY, JSON.stringify(Array.from(keys).slice(-300)))
  } catch {}
}

function readNotifyPref(): boolean {
  try {
    return window.localStorage.getItem(NOTIFY_KEY) === '1'
  } catch {
    return false
  }
}

function writeNotifyPref(on: boolean) {
  try {
    window.localStorage.setItem(NOTIFY_KEY, on ? '1' : '0')
  } catch {}
}

const notificationsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window

function pushSystemNotification(a: DueAlert) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  try {
    const n = new Notification(`${designator(a.entry.id)} · ${a.kind} · ${alertHeadline(a)}`, {
      body: `${a.entry.text}\n${toDTG(a.entry)}`,
      tag: a.key, // OS-level dedupe across tabs
      requireInteraction: a.kind !== 'DAY',
    })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {}
}

// ─── Clock: re-renders on scheduler boundaries, at least once a minute ───────

function useSchedulerClock(entries: CalendarEntry[]): Dayjs {
  const [now, setNow] = React.useState(() => dayjs())
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const t = dayjs()
      setNow(t)
      // align to the next minute or the next alert boundary, whichever is first
      const toMinute = 60_000 - (t.second() * 1000 + t.millisecond()) + 50
      timer = setTimeout(tick, Math.min(toMinute, msUntilNextBoundary(entries, t)))
    }
    tick()
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timer)
        tick()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [entries])
  return now
}

// ─── Widget ──────────────────────────────────────────────────────────────────

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: calendarLogs, isLoading, isError } = useCalendarLogs()
  // Separate mutation instances: react-query v3 only runs per-call callbacks
  // for the latest mutate() of an instance, so an alert firing mid-save would
  // otherwise swallow the entry form's onSuccess.
  const { mutate: createLog, isLoading: isSaving } = useCreateLog()
  const { mutate: logAlert } = useCreateLog()
  const { mutate: logStatus } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs().startOf('month'))
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [entryText, setEntryText] = React.useState('')
  const [entryTime, setEntryTime] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [formError, setFormError] = React.useState<string | null>(null)
  const [acked, setAcked] = React.useState<Set<string>>(readAcked)
  // optimistic: entries closed this session, before the refetch lands
  const [closedIds, setClosedIds] = React.useState<Set<string>>(() => new Set())
  const [notifyOn, setNotifyOn] = React.useState(
    () => readNotifyPref() && notificationsSupported() && Notification.permission === 'granted'
  )
  const firedRef = React.useRef<Set<string>>(new Set())

  const logs = (calendarLogs || []) as unknown as CalendarLog[]
  const entries = React.useMemo(() => buildEntries(logs), [calendarLogs])
  const serverFired = React.useMemo(() => firedAlertKeys(logs), [calendarLogs])
  const now = useSchedulerClock(entries)
  const today = now.format('YYYY-MM-DD')

  const refresh = React.useCallback(() => {
    queryClient.invalidateQueries(['/api/calendar'])
    queryClient.invalidateQueries(['/api/logs'])
  }, [queryClient])

  // ── Alert engine ──────────────────────────────────────────────────────────
  React.useEffect(() => {
    if (!calendarLogs) return // never fire before the server's fired-set is known
    const fired = new Set<string>([...serverFired, ...readFired(), ...firedRef.current])
    const due = dueAlerts(entries, now, fired)
    if (!due.length) return

    due.forEach((a) => fired.add(a.key))
    due.forEach((a) => firedRef.current.add(a.key))
    writeFired(fired)

    for (const a of due) {
      pushSystemNotification(a)
      logAlert(
        {
          text: alertLogText(a),
          event: 'calendar_alert',
          metadata: {
            entryId: a.entry.id,
            kind: a.kind,
            date: a.entry.date,
            time: a.entry.time,
            text: a.entry.text,
            entryType: a.entry.type,
            dtg: toDTG(a.entry),
          },
        },
        { onSuccess: refresh }
      )
    }
  }, [now, entries, serverFired, calendarLogs])

  // Banners are a pure function of (entries, now, ACKs): they survive reloads,
  // follow the entry T-15 → T-0, and clear when the entry is closed anywhere.
  const activeAlerts = React.useMemo(
    () => dueAlerts(entries, now, acked).filter((a) => !closedIds.has(a.entry.id)),
    [entries, now, acked, closedIds]
  )

  // ── Derived views ─────────────────────────────────────────────────────────
  const agenda = React.useMemo(() => {
    const floor = now.subtract(OVERDUE_WINDOW_DAYS, 'day').format('YYYY-MM-DD')
    const overdue = entries.filter((e) => e.date >= floor && isOverdue(e, now))
    const upcoming = entries.filter((e) => isUpcoming(e, now))
    return [...overdue, ...upcoming].slice(0, UPCOMING_LIMIT)
  }, [entries, now])

  const entriesOnDate = React.useMemo(
    () => (selectedDate ? entries.filter((e) => e.date === selectedDate) : []),
    [entries, selectedDate]
  )

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setFormError(null)
    setSelectedDate(selectedDate === key ? null : key)
    if (d.month() !== viewMonth.month()) setViewMonth(d.startOf('month'))
  }

  const handleAddEntry = () => {
    if (!selectedDate || isSaving) return
    const text = entryText.trim()
    if (!text) return
    let time: string | null = null
    if (entryTime.trim()) {
      time = normalizeTime(entryTime)
      if (!time) {
        setFormError('TIME: HH:MM')
        return
      }
    }
    setFormError(null)
    const date = selectedDate
    createLog(
      {
        text: entryLogText({ date, time, text, type: entryType }),
        event: 'calendar_entry',
        metadata: { date, time, text, entryType },
      },
      {
        onSuccess: () => {
          setEntryText('')
          setEntryTime('')
          refresh()
          try {
            recordCalendarSignal(entryType, date)
          } catch {}
        },
        onError: () => setFormError('NOT SAVED · RETRY'),
      }
    )
  }

  const setStatus = (e: CalendarEntry, status: 'done' | 'cancel' | 'open') => {
    const event = status === 'cancel' ? 'calendar_cancel' : 'calendar_done'
    const tag = status === 'done' ? 'DONE' : status === 'cancel' ? 'SCRUB' : 'REOPEN'
    setClosedIds((prev) => {
      const next = new Set(prev)
      status === 'open' ? next.delete(e.id) : next.add(e.id)
      return next
    })
    logStatus(
      {
        text: `[${tag}] ${designator(e.id)} ${e.type}: ${e.text} (${toDTG(e)})`,
        event,
        metadata: {
          entryId: e.id,
          date: e.date,
          time: e.time,
          text: e.text,
          entryType: e.type,
          ...(status === 'open' ? { reopen: true } : {}),
        },
      },
      {
        onSuccess: () => {
          refresh()
          try {
            recordSignal('log', 'calendar_update', { status, entryType: e.type, date: e.date })
          } catch {}
        },
      }
    )
  }

  const acknowledge = (key: string) =>
    setAcked((prev) => {
      const next = new Set(prev).add(key)
      writeAcked(next)
      return next
    })

  const toggleNotify = async () => {
    if (!notificationsSupported()) return
    if (notifyOn) {
      setNotifyOn(false)
      writeNotifyPref(false)
      return
    }
    let perm = Notification.permission
    if (perm === 'default') {
      try {
        perm = await Notification.requestPermission()
      } catch {}
    }
    const on = perm === 'granted'
    setNotifyOn(on)
    writeNotifyPref(on)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) {
      setViewMonth(dayjs().startOf('month'))
      setSelectedDate(today)
    }
    setIsCalendarOpen(!isCalendarOpen)
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Block label="Calendar:" blockView onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        {activeAlerts.length > 0 && (
          <div className="mb-16 space-y-8" role="alert" aria-live="assertive">
            {activeAlerts.map((a) => (
              <div key={a.key} className="border border-acc/40 px-8 py-8">
                <div className="flex justify-between items-baseline gap-8 uppercase tracking-widest">
                  <span>
                    <span className="animate-pulse">▲</span> {designator(a.entry.id)} · {a.kind}
                  </span>
                  <button
                    className="text-acc/40 hover:text-acc transition-opacity"
                    onClick={() => acknowledge(a.key)}
                  >
                    ACK
                  </button>
                </div>
                <div className="uppercase tracking-widest text-acc/60 mt-4">{alertHeadline(a)}</div>
                <div className="flex justify-between gap-16 mt-4">
                  <span className="text-acc">{a.entry.text}</span>
                  <span className="text-acc/40 tabular-nums whitespace-nowrap">{toDTG(a.entry)}</span>
                </div>
                {a.entry.type !== 'note' && (
                  <div className="mt-4">
                    <button
                      className="text-acc/40 hover:text-acc transition-opacity"
                      onClick={() => setStatus(a.entry, 'done')}
                    >
                      Mark done
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mb-16 flex items-center gap-16">
          <Button onClick={handleToggleCalendar}>{isCalendarOpen ? 'Close' : 'Add date'}</Button>
          {notificationsSupported() && (
            <button
              className={cn(
                'transition-opacity',
                notifyOn ? 'text-acc/60 hover:text-acc' : 'text-acc/30 hover:text-acc/60'
              )}
              onClick={toggleNotify}
              title="System notifications for scheduled entries"
            >
              Alerts: {notifyOn ? 'On' : 'Off'}
            </button>
          )}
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
                          isSelected && 'underline',
                          !isCurrentMonth && 'text-acc/20',
                          isCurrentMonth && !isToday && 'text-acc/40',
                          isToday && 'text-acc font-bold',
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80'
                        )}
                      >
                        {DAY_LETTERS[di]}
                        {d.date()}
                        {hasEntry ? '·' : ''}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>

            {selectedDate && (
              <div className="mt-8">
                <div className="text-acc/40 mb-8">{dayjs(selectedDate).format('dddd, MMMM D')}</div>

                {entriesOnDate.length > 0 && (
                  <div className="mb-8 space-y-1">
                    {entriesOnDate.map((e) => (
                      <EntryRow key={e.id} entry={e} now={now} onStatus={setStatus} />
                    ))}
                  </div>
                )}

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
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder={`Add ${entryType}...`}
                    maxLength={280}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 min-w-0 outline-none focus:border-acc/40"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={entryTime}
                    onChange={(e) => {
                      setEntryTime(e.target.value)
                      setFormError(null)
                    }}
                    onBlur={() => {
                      const t = normalizeTime(entryTime)
                      if (t) setEntryTime(t)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddEntry()
                    }}
                    placeholder="HH:MM"
                    aria-label="Time (optional, 24h)"
                    maxLength={5}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 w-[5.5em] tabular-nums outline-none focus:border-acc/40"
                  />
                  <Button onClick={handleAddEntry} disabled={isSaving || !entryText.trim()}>
                    Add
                  </Button>
                </div>
                {formError && (
                  <div className="mt-4 uppercase tracking-widest text-acc/60">{formError}</div>
                )}
              </div>
            )}
          </div>
        )}

        {agenda.length > 0 && (
          <div className="space-y-1">
            {agenda.map((e) => (
              <AgendaRow key={e.id} entry={e} now={now} onStatus={setStatus} />
            ))}
          </div>
        )}

        {agenda.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">
            {isLoading ? 'Loading…' : isError ? 'Calendar offline.' : 'No upcoming dates.'}
          </div>
        )}
      </div>
    </Block>
  )
}

// ─── Rows ────────────────────────────────────────────────────────────────────

type RowProps = {
  entry: CalendarEntry
  now: Dayjs
  onStatus: (e: CalendarEntry, s: 'done' | 'cancel' | 'open') => void
}

const RowActions: React.FC<RowProps> = ({ entry, onStatus }) => (
  <span className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity whitespace-nowrap">
    {entry.status === 'open' ? (
      <>
        {entry.type !== 'note' && (
          <button
            className="text-acc/40 hover:text-acc ml-8"
            onClick={() => onStatus(entry, 'done')}
            aria-label="Mark done"
            title="Done"
          >
            ✓
          </button>
        )}
        <button
          className="text-acc/40 hover:text-acc ml-8"
          onClick={() => onStatus(entry, 'cancel')}
          aria-label="Scrub entry"
          title="Scrub"
        >
          ×
        </button>
      </>
    ) : (
      <button
        className="text-acc/40 hover:text-acc ml-8"
        onClick={() => onStatus(entry, 'open')}
        title="Reopen"
      >
        ↺
      </button>
    )}
  </span>
)

const AgendaRow: React.FC<RowProps> = (props) => {
  const { entry, now } = props
  const cd = countdown(entry, now)
  const hot = cd === 'NOW' || cd === 'OVERDUE' || cd.startsWith('T+') || /^T-00:/.test(cd)
  return (
    <div className="group flex justify-between gap-16">
      <span className="text-acc whitespace-nowrap">
        <span className="hidden sm:inline">{dayjs(entry.date).format('dddd, MMMM D, YYYY')}</span>
        <span className="sm:hidden">{dayjs(entry.date).format('ddd, MMM D')}</span>
        {entry.time && <span className="tabular-nums"> {entry.time}</span>}
      </span>
      <span className="text-acc text-right">
        {entry.text}
        <span className={cn('ml-8 tabular-nums uppercase whitespace-nowrap', hot ? 'text-acc' : 'text-acc/30')}>
          {cd}
        </span>
        <RowActions {...props} />
      </span>
    </div>
  )
}

const EntryRow: React.FC<RowProps> = (props) => {
  const { entry } = props
  const closed = entry.status !== 'open'
  return (
    <div className="group flex justify-between gap-16">
      <span className={cn('whitespace-nowrap tabular-nums', closed ? 'text-acc/30' : 'text-acc/60')}>
        {entry.time || 'ALL DAY'} · <span className="capitalize">{entry.type}</span>
      </span>
      <span className={cn('text-right', closed ? 'text-acc/30 line-through' : 'text-acc/80')}>
        {entry.text}
        <RowActions {...props} />
      </span>
    </div>
  )
}
