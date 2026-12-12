/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'

/**
 * Calendar alert preferences + local fired-alert ledger.
 * In-app banners always fire; `systemAlerts` additionally raises an OS
 * notification (requires browser permission, requested from a user gesture).
 */

const PREF_KEY = 'lot_calendar_system_alerts'
const FIRED_KEY = 'lot_calendar_fired_alerts'
const FIRED_MAX = 400

function readBool(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export const $calendarSystemAlerts = atom<boolean>(readBool(PREF_KEY))

$calendarSystemAlerts.listen((v) => {
  try {
    localStorage.setItem(PREF_KEY, v ? '1' : '0')
  } catch {}
})

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

/** Toggle OS alerts. Must be called from a click handler so the permission prompt is allowed. */
export async function toggleCalendarSystemAlerts(): Promise<void> {
  if ($calendarSystemAlerts.get()) {
    $calendarSystemAlerts.set(false)
    return
  }
  if (!notificationsSupported()) return
  try {
    const perm =
      Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission
    $calendarSystemAlerts.set(perm === 'granted')
  } catch {
    $calendarSystemAlerts.set(false)
  }
}

/** Local ledger — guards against double-firing across tabs before the server log lands. */
export function readLocalFired(): string[] {
  try {
    const raw = localStorage.getItem(FIRED_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function writeLocalFired(key: string): void {
  try {
    const arr = readLocalFired().filter((k) => k !== key)
    arr.push(key)
    localStorage.setItem(FIRED_KEY, JSON.stringify(arr.slice(-FIRED_MAX)))
  } catch {}
}

/**
 * Run the alert fire step under a cross-tab Web Lock (serialised across every
 * open LOT tab on this device). Falls back to running directly where the
 * Locks API is unavailable — the localStorage ledger still dedups.
 */
export function withFireLock(fn: () => void): void {
  const locks = typeof navigator !== 'undefined' ? (navigator as any).locks : null
  if (!locks || typeof locks.request !== 'function') {
    fn()
    return
  }
  let ran = false
  try {
    Promise.resolve(
      locks.request('lot-calendar-fire', () => {
        ran = true
        fn()
      })
    ).catch(() => {
      if (!ran) fn()
    })
  } catch {
    if (!ran) fn()
  }
}
