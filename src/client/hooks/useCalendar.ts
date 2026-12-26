/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import {
  useCalendarAction,
  useCalendarEntries,
  useCreateCalendarEntry,
} from '#client/queries'
import { isRouteActive } from '#client/stores/router'
import dayjs from '#client/utils/dayjs'
import type { CalendarAction, CalendarEntry } from '#shared/utils/calendar'

const CALENDAR_KEY = ['/api/calendar']
const NO_ENTRIES: CalendarEntry[] = []

export function formatEntryTime(time: string, is12h: boolean): string {
  return dayjs(`2000-01-01T${time}`).format(is12h ? 'h:mm A' : 'HH:mm')
}

/** Calendar entries plus the writes that keep them and the Log in step. */
export function useCalendar() {
  const queryClient = useQueryClient()
  const { data: entries = NO_ENTRIES, isError } = useCalendarEntries()
  const { mutateAsync: createEntry } = useCreateCalendarEntry()
  const { mutateAsync: runAction } = useCalendarAction()

  const store = React.useCallback(
    async (update: (entries: CalendarEntry[]) => CalendarEntry[]) => {
      // A poll already in flight would overwrite this with older data
      await queryClient.cancelQueries(CALENDAR_KEY)
      queryClient.setQueryData<CalendarEntry[]>(CALENDAR_KEY, (old) =>
        update(old || [])
      )
      // Reloading the Log while it is open would swap the note being typed for a
      // fresh one. Mark it stale instead; it reloads on the next visit.
      queryClient.invalidateQueries(['/api/logs'], {
        refetchActive: !isRouteActive('logs'),
      })
    },
    [queryClient]
  )

  const create = React.useCallback(
    async (data: Pick<CalendarEntry, 'date' | 'time' | 'text' | 'entryType'>) => {
      const entry = await createEntry(data)
      await store((old) => [...old.filter((e) => e.id !== entry.id), entry])
    },
    [createEntry, store]
  )

  const act = React.useCallback(
    async (id: string, action: CalendarAction, lateSec?: number) => {
      const { entry } = await runAction({ id, action, lateSec })
      await store((old) =>
        entry ? old.map((e) => (e.id === id ? entry : e)) : old.filter((e) => e.id !== id)
      )
    },
    [runAction, store]
  )

  return { entries, isError, create, act }
}
