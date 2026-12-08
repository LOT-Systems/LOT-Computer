/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar client layer — one hook shared by the Calendar widget, the
 * "Next:" line on System and the app-wide alert dispatcher.
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { useCalendarLogs, useCreateLog } from '#client/queries'
import {
  buildCalendarState,
  type CalendarEntry,
  type CalendarEntryType,
  type CalendarStatus,
} from '#shared/utils/calendar'

const FIRED_STORAGE_KEY = 'lot.calendar.fired.v1'
const FIRED_TTL_MS = 3 * 24 * 60 * 60 * 1000

/** Locally fired alert keys (shared across tabs via localStorage) */
export function readLocalFired(): Map<string, number> {
  try {
    const raw = window.localStorage.getItem(FIRED_STORAGE_KEY)
    if (!raw) return new Map()
    const parsed = JSON.parse(raw) as Record<string, number>
    const now = Date.now()
    return new Map(Object.entries(parsed).filter(([, t]) => now - t < FIRED_TTL_MS))
  } catch {
    return new Map()
  }
}

export function markLocalFired(key: string) {
  try {
    const map = readLocalFired()
    map.set(key, Date.now())
    window.localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(Object.fromEntries(map)))
  } catch {
    /* storage unavailable — server-side idempotency still protects Log */
  }
}

export function invalidateCalendar(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries(['/api/calendar'])
  queryClient.invalidateQueries(['/api/logs'])
}

export function useCalendar() {
  const queryClient = useQueryClient()
  const { data: logs, isLoading, isError } = useCalendarLogs()
  const { mutate: createLog, mutateAsync: createLogAsync } = useCreateLog()

  const state = React.useMemo(() => buildCalendarState(logs || []), [logs])

  const addEntry = React.useCallback(
    (
      input: { date: string; time: string | null; text: string; type: CalendarEntryType },
      opts?: { onSuccess?: () => void; onError?: () => void }
    ) => {
      const when = input.time ? ` ${input.time}` : ''
      createLog(
        {
          text: `[SCHEDULE] ${input.type}: ${input.text} (${input.date}${when})`,
          event: 'calendar_entry',
          metadata: {
            date: input.date,
            ...(input.time ? { time: input.time } : {}),
            text: input.text,
            entryType: input.type,
          },
        },
        {
          onSuccess: () => {
            invalidateCalendar(queryClient)
            opts?.onSuccess?.()
          },
          onError: () => opts?.onError?.(),
        }
      )
    },
    [createLog, queryClient]
  )

  const setStatus = React.useCallback(
    (entry: CalendarEntry, status: CalendarStatus) => {
      const verb = status === 'done' ? 'DONE' : status === 'cancelled' ? 'SCRUBBED' : 'REACTIVATED'
      createLog(
        {
          text: `[SCHEDULE] ${verb} // ${entry.type.toUpperCase()}: ${entry.text}`,
          event: 'calendar_status',
          metadata: { entryId: entry.id, status },
        },
        { onSuccess: () => invalidateCalendar(queryClient) }
      )
    },
    [createLog, queryClient]
  )

  return {
    ...state,
    isLoading,
    isError,
    addEntry,
    setStatus,
    createLogAsync,
  }
}
