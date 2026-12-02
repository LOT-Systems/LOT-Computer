/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'

/**
 * LOT® Email — unread state shared by the Sync nav tab and Sync → Mail.
 *
 * "Seen" is per browser (localStorage): userId → ms timestamp the thread
 * was last opened. `$mailUnread` drives the "●" on the Sync tab so new
 * mail is visible from Log or System, not only inside Sync.
 */
const SEEN_KEY = 'lot-mail-seen'

export const $mailUnread = atom<boolean>(false)

export function readMailSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

export function markMailSeen(userId: string): Record<string, number> {
  const next = { ...readMailSeen(), [userId]: Date.now() }
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(next))
  } catch {}
  return next
}

export interface UnreadThreadLike {
  userId: string
  lastAt: string
  lastIsMine: boolean
}

export function hasUnreadMail(
  threads: UnreadThreadLike[],
  seen: Record<string, number> = readMailSeen()
): boolean {
  return threads.some(
    (t) => !t.lastIsMine && new Date(t.lastAt).getTime() > (seen[t.userId] || 0)
  )
}
