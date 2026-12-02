/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCalendar, useCreateLog } from '#client/queries'
import {
  foldCalendar,
  formatDTG,
  type CalendarAlert,
  type CalendarEntry,
  type CalendarEntryType,
  type CalendarLogRow,
  type CalendarStatus,
} from '#client/utils/calendar'

const CAL_KEY = ['/api/calendar']
const LOGS_KEY = ['/api/logs']

/**
 * Single source of truth for calendar state + every write the calendar makes.
 * Writes are appended optimistically to the cached ledger so the UI and the
 * alert engine react instantly, then reconciled with the server.
 */
export function useCalendarLedger() {
  const queryClient = useQueryClient()
  const { data: rows = [], isLoading, isError } = useCalendar()
  const { mutateAsync: createLog } = useCreateLog()

  const folded = React.useMemo(() => foldCalendar(rows), [rows])

  const write = React.useCallback(
    async (event: string, text: string, metadata: Record<string, any>) => {
      const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const optimistic: CalendarLogRow = {
        id: tempId,
        event,
        text,
        metadata,
        createdAt: new Date().toISOString(),
      }
      queryClient.setQueryData<CalendarLogRow[]>(CAL_KEY, (prev = []) => [optimistic, ...prev])
      try {
        const log = await createLog({ text, event, metadata })
        queryClient.setQueryData<CalendarLogRow[]>(CAL_KEY, (prev = []) =>
          prev.map((r) =>
            r.id === tempId
              ? { id: log.id, event, text, metadata, createdAt: String(log.createdAt) }
              : r
          )
        )
        return log
      } catch (err) {
        // Roll back so the UI never shows something the server didn't store.
        queryClient.setQueryData<CalendarLogRow[]>(CAL_KEY, (prev = []) =>
          prev.filter((r) => r.id !== tempId)
        )
        throw err
      } finally {
        queryClient.invalidateQueries(LOGS_KEY)
      }
    },
    [queryClient, createLog]
  )

  const addEntry = React.useCallback(
    (input: { date: string; time: string | null; text: string; type: CalendarEntryType }) => {
      const dtg = formatDTG(input)
      return write(
        'calendar_entry',
        `[SCHEDULE] ${input.type.toUpperCase()} · ${dtg} · ${input.text}`,
        {
          date: input.date,
          ...(input.time ? { time: input.time } : {}),
          text: input.text,
          entryType: input.type,
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }
      )
    },
    [write]
  )

  const setStatus = React.useCallback(
    (entry: CalendarEntry, status: CalendarStatus) => {
      if (entry.id.startsWith('tmp-')) return Promise.resolve(null)
      const verb = status === 'done' ? 'COMPLETE' : status === 'cancelled' ? 'SCRUBBED' : 'REOPENED'
      return write(
        'calendar_status',
        `[SCHEDULE] ${verb} · ${entry.type.toUpperCase()} · ${formatDTG(entry)} · ${entry.text}`,
        { entryId: entry.id, status, date: entry.date, text: entry.text, entryType: entry.type }
      )
    },
    [write]
  )

  const logAlert = React.useCallback(
    (alert: CalendarAlert) => {
      if (alert.entryId.startsWith('tmp-')) return Promise.resolve(null)
      const e = alert.entry
      return write(
        'calendar_alert',
        `[ALERT] ${alert.stage} · ${e.type.toUpperCase()} · ${formatDTG(e)} · ${e.text}`,
        {
          entryId: alert.entryId,
          stage: alert.stage,
          dueAt: new Date(alert.dueAt).toISOString(),
          date: e.date,
          ...(e.time ? { time: e.time } : {}),
          text: e.text,
          entryType: e.type,
        }
      )
    },
    [write]
  )

  return { ...folded, isLoading, isError, addEntry, setStatus, logAlert }
}
