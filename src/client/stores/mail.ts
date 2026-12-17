/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — shared read state.
 *
 * One source of truth for "what has this member already seen", used by
 * the Sync inbox (new vs. faded rows) and the nav (Sync ● signal).
 * Persisted in localStorage; every access is guarded so private
 * windows / blocked storage simply behave as "nothing seen yet".
 */

import * as React from 'react'
import { atom } from 'nanostores'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { useMail } from '#client/queries'
import { sync } from '#client/sync'

const MAIL_SEEN_KEY = 'lot-mail-seen-at'

const readSeenAt = (): number => {
  try {
    return Number(localStorage.getItem(MAIL_SEEN_KEY)) || 0
  } catch {
    return 0
  }
}

export const mailSeenAt = atom<number>(readSeenAt())

/** Mark everything up to `ts` (ms) as read. Never moves backwards. */
export function markMailSeen(ts: number) {
  const next = Math.max(ts, mailSeenAt.get())
  if (next === mailSeenAt.get()) return
  mailSeenAt.set(next)
  try {
    localStorage.setItem(MAIL_SEEN_KEY, String(next))
  } catch {}
}

/**
 * Inbox + live refresh. Call once per mounted surface; react-query
 * dedupes the request. `enabled` lets logged-out layouts skip it.
 */
export function useMailInbox(enabled = true) {
  const queryClient = useQueryClient()
  const { data } = useMail({ enabled })
  const seenAt = useStore(mailSeenAt)

  React.useEffect(() => {
    if (!enabled) return
    const refresh = () => queryClient.invalidateQueries(['/api/mail'])
    // Server delivers these privately: only to sender + receiver
    const a = sync.listen('lot_mail', refresh)
    const b = sync.listen('direct_message' as any, refresh)
    return () => {
      a.dispose()
      b.dispose()
    }
  }, [enabled])

  const messages = enabled ? data?.messages || [] : []
  const unread = messages.filter(
    (m) => new Date(m.createdAt).getTime() > seenAt
  ).length
  return { messages, unread, seenAt }
}
