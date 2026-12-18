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
import type { Dayjs } from '#client/utils/dayjs'
import { recordCalendarSignal } from '#client/stores/intentionEngine'
import {
  type CalendarAlert,
  type CalendarEntry,
  type EntryStatus,
  type EntryType,
  ENTRY_TYPES,
  alertLogText,
  alertSerial,
  alertsForEntry,
  deriveEntries,
  entryDate,
  firedAlertKeys,
  formatCountdown,
  formatDTG,
  getDueAlerts,
  getNextTimed,
  getUpcoming,
  isOverdue,
  msUntilNextAlert,
  parseEntryInput,
  phaseLabel,
  toDateKey,
} from '#client/utils/calendar'

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const LOCK_PREFIX = 'lot-cal-alert:'
const ACK_KEY = 'lot-cal-ack'
const SCAN_INTERVAL_MS = 20_000

function getMonthWeeks(year: number, month: number): Dayjs[][] {
  const first = dayjs().year(year).month(month).startOf('month')
  const last = dayjs().year(year).month(month).endOf('month')

  const isoDay = first.day() === 0 ? 6 : first.day() - 1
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

// ─── storage helpers (never throw) ──────────────────────────────────────────

function claimAlert(key: string): boolean {
  // Cross-tab lock so two open tabs never log the same alert twice.
  try {
    const k = LOCK_PREFIX + key
    if (localStorage.getItem(k)) return false
    localStorage.setItem(k, String(Date.now()))
    return true
  } catch {
    return true
  }
}

function pruneAlertLocks() {
  try {
    const cutoff = Date.now() - 3 * 24 * 3600 * 1000
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && k.startsWith(LOCK_PREFIX) && Number(localStorage.getItem(k)) < cutoff) {
        localStorage.removeItem(k)
      }
    }
  } catch {}
}

function readAcks(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(ACK_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

function writeAcks(acks: Set<string>) {
  try {
    sessionStorage.setItem(ACK_KEY, JSON.stringify(Array.from(acks).slice(-100)))
  } catch {}
}

function pushBrowserNotification(a: CalendarAlert) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const when = a.entry.time ? ` · ${a.entry.time}` : ''
    new Notification(`${a.precedence} // ${phaseLabel(a.phase)}`, {
      body: `${a.entry.type.toUpperCase()}${when} — ${a.entry.text}`,
      tag: a.key,
      silent: a.precedence === 'ROUTINE',
    })
  } catch {}
}

// ─── hooks ──────────────────────────────────────────────────────────────────

/** Ticking clock. Second resolution only while a countdown is visible. */
function useNow(intervalMs: number): Date {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

// ─── alert banner ───────────────────────────────────────────────────────────

const AlertBanner: React.FC<{
  alert: CalendarAlert
  onAck: () => void
  onDone: () => void
}> = ({ alert, onAck, onDone }) => {
  const { entry, precedence } = alert
  const isFlash = precedence === 'FLASH'
  return (
    <div
      role="alert"
      className={cn(
        'border-l-2 pl-8 mb-8 tabular-nums',
        isFlash ? 'border-acc' : 'border-acc/40'
      )}
    >
      <div className="flex flex-wrap gap-x-8 uppercase tracking-widest">
        <span className={cn('text-acc', isFlash && 'animate-pulse')}>{precedence}</span>
        <span className="text-acc/40">CAL-ALERT {alertSerial(alert.key)}</span>
        <span className="text-acc/40">{formatDTG(new Date(alert.at))}</span>
      </div>
      <div className="uppercase tracking-widest text-acc/60">
        {phaseLabel(alert.phase)} · {entry.type}
        {entry.time && ` · ${entry.time}`}
      </div>
      <div className="text-acc">{entry.text}</div>
      <div className="flex gap-8 mt-4 uppercase tracking-widest">
        <button className="text-acc/40 hover:text-acc transition-opacity" onClick={onAck}>
          Ack
        </button>
        {entry.type === 'task' && (
          <button className="text-acc/40 hover:text-acc transition-opacity" onClick={onDone}>
            Done
          </button>
        )}
      </div>
    </div>
  )
}

// ─── widget ─────────────────────────────────────────────────────────────────

export function CalendarWidget() {
  const queryClient = useQueryClient()
  const { data: logs = [] } = useLogs()
  const { mutate: createLog } = useCreateLog()

  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [viewMonth, setViewMonth] = React.useState(() => dayjs())
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)
  const [isAddingEntry, setIsAddingEntry] = React.useState(false)
  const [entryText, setEntryText] = React.useState('')
  const [entryType, setEntryType] = React.useState<EntryType>('note')
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [activeAlerts, setActiveAlerts] = React.useState<CalendarAlert[]>([])
  const [acks, setAcks] = React.useState<Set<string>>(readAcks)
  const [notifPermission, setNotifPermission] = React.useState<string>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  )
  // Status changes applied optimistically until the Log refetch lands.
  const [pendingStatus, setPendingStatus] = React.useState<Record<string, EntryStatus>>({})

  const entries = React.useMemo<CalendarEntry[]>(() => {
    const base = deriveEntries(logs)
    if (Object.keys(pendingStatus).length === 0) return base
    return base.map(e => (pendingStatus[e.id] ? { ...e, status: pendingStatus[e.id] } : e))
  }, [logs, pendingStatus])

  const fired = React.useMemo(() => firedAlertKeys(logs), [logs])

  const hasCountdown = getNextTimed(entries, new Date()) !== null
  const now = useNow(hasCountdown ? 1000 : 30_000)
  const today = toDateKey(now)

  const upcomingEntries = React.useMemo(() => getUpcoming(entries, now), [entries, today])

  const entriesOnDate = React.useMemo(() => {
    if (!selectedDate) return []
    return entries.filter(e => e.date === selectedDate)
  }, [entries, selectedDate])

  const datesWithEntries = React.useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => e.status === 'open' && set.add(e.date))
    return set
  }, [entries])

  const weeks = React.useMemo(
    () => getMonthWeeks(viewMonth.year(), viewMonth.month()),
    [viewMonth]
  )

  const refetchLogs = React.useCallback(() => {
    queryClient.refetchQueries(['/api/logs'])
  }, [queryClient])

  // ── alert scanner ────────────────────────────────────────────────────────
  const entriesRef = React.useRef(entries)
  const firedRef = React.useRef(fired)
  entriesRef.current = entries
  firedRef.current = fired

  const fireAlert = React.useCallback(
    (a: CalendarAlert) => {
      setActiveAlerts(prev => (prev.some(p => p.key === a.key) ? prev : [...prev, a]))
      if (!claimAlert(a.key)) return
      pushBrowserNotification(a)
      createLog(
        {
          text: alertLogText(a),
          event: 'calendar_alert',
          metadata: {
            alertKey: a.key,
            entryId: a.entryId,
            phase: a.phase,
            precedence: a.precedence,
            serial: alertSerial(a.key),
            dtg: formatDTG(new Date(a.at)),
            entryType: a.entry.type,
            date: a.entry.date,
            time: a.entry.time,
            text: a.entry.text,
          },
        },
        { onSuccess: refetchLogs }
      )
    },
    [createLog, refetchLogs]
  )

  React.useEffect(() => {
    pruneAlertLocks()
    let timeout: number | undefined

    const scan = () => {
      const t = new Date()
      for (const a of getDueAlerts(entriesRef.current, firedRef.current, t)) fireAlert(a)
      // Re-arm precisely for the next trigger, capped by the scan interval.
      const wait = msUntilNextAlert(entriesRef.current, firedRef.current, t)
      window.clearTimeout(timeout)
      timeout = window.setTimeout(scan, Math.min(wait ?? SCAN_INTERVAL_MS, SCAN_INTERVAL_MS) + 50)
    }

    scan()
    const onVisible = () => document.visibilityState === 'visible' && scan()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [fireAlert, entries])

  // Recover alerts that fired in an earlier session (or another tab) but
  // were never acknowledged — they stay on deck until ACK or the entry closes.
  const visibleAlerts = React.useMemo(() => {
    const byKey = new Map<string, CalendarAlert>()
    activeAlerts.forEach(a => byKey.set(a.key, a))
    const t = now.getTime()
    for (const log of logs) {
      if (log.event !== 'calendar_alert') continue
      const m = log.metadata || {}
      const key = m.alertKey as string
      if (!key || byKey.has(key) || acks.has(key)) continue
      const created = new Date(log.createdAt as any).getTime()
      if (!(t - created < 2 * 3600 * 1000)) continue
      const entry = entries.find(e => e.id === m.entryId)
      if (!entry) continue
      const spec = alertsForEntry(entry).find(a => a.key === key)
      if (spec) byKey.set(key, spec)
    }
    // Keep only the latest phase per entry, open entries, not acknowledged.
    const latest = new Map<string, CalendarAlert>()
    for (const a of byKey.values()) {
      const live = entries.find(e => e.id === a.entryId)
      if (!live || live.status !== 'open' || acks.has(a.key)) continue
      const prev = latest.get(a.entryId)
      if (!prev || a.at > prev.at) latest.set(a.entryId, { ...a, entry: live })
    }
    return Array.from(latest.values()).sort((a, b) => b.at - a.at)
  }, [activeAlerts, logs, entries, acks, now])

  const acknowledge = (key: string) => {
    const next = new Set(acks)
    next.add(key)
    setAcks(next)
    writeAcks(next)
    setActiveAlerts(prev => prev.filter(a => a.key !== key))
  }

  // ── actions ──────────────────────────────────────────────────────────────

  const setStatus = (entry: CalendarEntry, status: EntryStatus) => {
    setPendingStatus(p => ({ ...p, [entry.id]: status }))
    setFocusedId(null)
    const verb = status === 'done' ? 'DONE' : status === 'cancelled' ? 'CANCELLED' : 'REOPENED'
    createLog(
      {
        text: `[SCHEDULE] ${verb}: ${entry.type} · ${entry.text} (${dayjs(entry.date).format('MMM D')}${entry.time ? ` ${entry.time}` : ''})`,
        event: 'calendar_status',
        metadata: { entryId: entry.id, status, date: entry.date, entryType: entry.type, text: entry.text },
      },
      {
        onSuccess: refetchLogs,
        onError: () =>
          setPendingStatus(p => {
            const { [entry.id]: _, ...rest } = p
            return rest
          }),
      }
    )
  }

  const handleDateClick = (d: Dayjs) => {
    const key = d.format('YYYY-MM-DD')
    setSelectedDate(selectedDate === key ? null : key)
  }

  const handleAddEntry = () => {
    if (!selectedDate) return
    const { time, text } = parseEntryInput(entryText)
    if (!text) return

    const dateLabel = dayjs(selectedDate).format('dddd, MMMM D, YYYY')
    const date = selectedDate

    createLog(
      {
        text: `[SCHEDULE] ${entryType}: ${text} (${dateLabel}${time ? ` ${time}` : ''})`,
        event: 'calendar_entry',
        metadata: { date, time, text, entryType },
      },
      {
        onSuccess: () => {
          refetchLogs()
          try {
            recordCalendarSignal(entryType, date)
          } catch (_) {}
        },
      }
    )

    setEntryText('')
    setIsAddingEntry(false)
  }

  const handleToggleCalendar = () => {
    if (!isCalendarOpen) setViewMonth(dayjs())
    setIsCalendarOpen(!isCalendarOpen)
  }

  const requestNotifications = () => {
    try {
      Notification.requestPermission().then(p => setNotifPermission(p))
    } catch {}
  }

  const countdownTarget = getNextTimed(entries, now)

  return (
    <Block label="Calendar:" blockView contentClassName="min-w-0" onLabelClick={handleToggleCalendar}>
      <div className="w-full">
        <div className="mb-16 flex items-center justify-between gap-16">
          <Button onClick={handleToggleCalendar}>Add date</Button>
          {countdownTarget && (
            <span className="text-acc/60 tabular-nums text-right truncate min-w-0">
              {formatCountdown(entryDate(countdownTarget).getTime() - now.getTime())}
              <span className="text-acc/40"> · {countdownTarget.text}</span>
            </span>
          )}
        </div>

        {visibleAlerts.map(a => (
          <AlertBanner
            key={a.key}
            alert={a}
            onAck={() => acknowledge(a.key)}
            onDone={() => {
              acknowledge(a.key)
              setStatus(a.entry, 'done')
            }}
          />
        ))}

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
                          hasEntry && isCurrentMonth && !isToday && 'text-acc/80'
                        )}
                      >
                        {DAY_LETTERS[di]}
                        {d.date()}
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
                    placeholder={`14:30 ${entryType === 'call' ? 'Call with…' : `Add ${entryType}…`}`}
                    className="bg-transparent border border-acc/20 text-acc px-4 py-2 flex-1 outline-none focus:border-acc/40"
                    autoFocus
                  />
                  <Button onClick={handleAddEntry}>Add</Button>
                </div>
                <div className="text-acc/30 mt-4">Optional time first — alerts at T-15 and H-hour.</div>
              </div>
            )}

            {selectedDate && entriesOnDate.length > 0 && (
              <div className="mt-8">
                <div className="text-acc/40 mb-4">{dayjs(selectedDate).format('dddd, MMMM D')}</div>
                {entriesOnDate.map(e => (
                  <div
                    key={e.id}
                    className={cn(
                      'mb-1 tabular-nums',
                      e.status === 'open' ? 'text-acc/80' : 'text-acc/30 line-through'
                    )}
                  >
                    {e.time && <span className="text-acc/40">{e.time} </span>}
                    {e.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {upcomingEntries.length > 0 && (
          <div className="space-y-1">
            {upcomingEntries.map(entry => {
              const overdue = isOverdue(entry, now)
              const focused = focusedId === entry.id
              return (
                <div key={entry.id}>
                  <div
                    className="flex flex-wrap justify-between gap-x-16 cursor-pointer"
                    onClick={() => setFocusedId(focused ? null : entry.id)}
                  >
                    <span className={cn('sm:whitespace-nowrap tabular-nums', overdue ? 'text-acc/40' : 'text-acc')}>
                      {dayjs(entry.date).format('dddd, MMMM D, YYYY')}
                      {entry.time && <span className="text-acc/60"> {entry.time}</span>}
                    </span>
                    <span className={cn('text-right ml-auto', overdue ? 'text-acc/40' : 'text-acc')}>
                      {overdue && <span className="uppercase tracking-widest">Overdue · </span>}
                      {entry.text}
                    </span>
                  </div>
                  {focused && (
                    <div className="flex justify-end gap-8 text-acc/40 uppercase tracking-widest">
                      <span className="text-acc/30">{entry.type}</span>
                      <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'done')}>
                        Done
                      </button>
                      <button className="hover:text-acc transition-opacity" onClick={() => setStatus(entry, 'cancelled')}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {upcomingEntries.length === 0 && !isCalendarOpen && (
          <div className="text-acc/40">No upcoming dates.</div>
        )}

        {notifPermission === 'default' && upcomingEntries.some(e => e.time) && (
          <button
            className="mt-8 text-acc/30 hover:text-acc/60 transition-opacity"
            onClick={requestNotifications}
          >
            Enable system alerts
          </button>
        )}
      </div>
    </Block>
  )
}
