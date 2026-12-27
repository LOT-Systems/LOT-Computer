/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { createHash } from 'crypto'

/**
 * Deterministic Log id for a calendar alert.
 *
 * One alert = one (user, entry, schedule revision, stage). Using that identity
 * as the primary key lets Postgres reject duplicates, so a retry or a second
 * device can never write the same alert twice. No migration needed.
 * Returns null when metadata is incomplete (caller falls back to a random id).
 */
export function calendarAlertLogId(
  userId: string,
  metadata: Record<string, any> | null | undefined
): string | null {
  const { entryId, stage, rev } = metadata || {}
  if (typeof entryId !== 'string' || !entryId) return null
  if (typeof stage !== 'string' || !stage) return null
  const identity = JSON.stringify([userId, entryId, typeof rev === 'string' ? rev : '', stage])
  return hashId(`lot-calendar-alert:${identity}`)
}

/** Same idea for stopping a clock: one run is stopped once, whichever tab or device gets there first. */
export function calendarStopLogId(
  userId: string,
  metadata: Record<string, any> | null | undefined
): string | null {
  const { action, trackId } = metadata || {}
  if (action !== 'stop' || typeof trackId !== 'string' || !trackId) return null
  return hashId(`lot-calendar-stop:${JSON.stringify([userId, trackId])}`)
}

/** One submitted form creates one entry, however often the save is retried. Older clients send no key. */
export function calendarEntryLogId(
  userId: string,
  metadata: Record<string, any> | null | undefined
): string | null {
  const { key } = metadata || {}
  if (typeof key !== 'string' || !key) return null
  return hashId(`lot-calendar-entry:${JSON.stringify([userId, key])}`)
}

function hashId(input: string): string {
  const b = createHash('sha256').update(input).digest().subarray(0, 16)
  b[6] = (b[6] & 0x0f) | 0x80 // UUID version 8 (custom)
  b[8] = (b[8] & 0x3f) | 0x80 // RFC variant
  const h = b.toString('hex')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}
