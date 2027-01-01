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

/** The browser refuses notifications for LOT; only its own settings can change that. */
export const notificationsBlocked = () =>
  notificationsSupported() && Notification.permission === 'denied'

/** System alerts reach the desktop: chosen here, and still allowed by the browser, which can take it back. */
export const systemAlertsActive = (chosen: boolean) =>
  chosen && notificationsSupported() && Notification.permission === 'granted'

const NOTIFICATION_TAG = 'lot-cal-'
/** Notifications raised without a service worker. Those of a worker are listed by the browser. */
const pageNotifications = new Map<string, Notification>()

const workerRegistration = async () => {
  try {
    return (await navigator.serviceWorker?.getRegistration()) ?? null
  } catch {
    return null
  }
}

/**
 * Raise an OS notification for an alert. Goes through the service worker where there is one:
 * phones refuse `new Notification()`, and a click then works after the tab is gone (see public/sw.js).
 */
export async function raiseNotification(key: string, title: string, body: string, sticky: boolean): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  const options = { body, tag: NOTIFICATION_TAG + key, icon: '/icon/icon-192.png', requireInteraction: sticky }
  const registration = await workerRegistration()
  if (registration?.active) {
    try {
      await registration.showNotification(title, options)
      return
    } catch {}
  }
  try {
    const n = new Notification(title, options)
    pageNotifications.set(key, n)
    n.onclose = () => pageNotifications.delete(key)
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {}
}

/** Close the OS notifications of alerts that were handled. `keep` decides per alert key. */
export async function closeNotifications(keep: (key: string) => boolean): Promise<void> {
  pageNotifications.forEach((n, key) => {
    if (!keep(key)) n.close()
  })
  try {
    for (const n of (await (await workerRegistration())?.getNotifications()) ?? []) {
      if (n.tag.startsWith(NOTIFICATION_TAG) && !keep(n.tag.slice(NOTIFICATION_TAG.length))) n.close()
    }
  } catch {}
}

/** Toggle OS alerts. Must be called from a click handler so the permission prompt is allowed. */
export async function toggleCalendarSystemAlerts(): Promise<void> {
  if (systemAlertsActive($calendarSystemAlerts.get())) {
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

// ── Alert timer ─────────────────────────────────────────────────────────────

let timerWorker: Worker | null | undefined
let timerId = 0
const wakes = new Map<number, () => void>()

function getTimerWorker(): Worker | null {
  if (timerWorker !== undefined) return timerWorker
  timerWorker = null
  try {
    const worker = new Worker('/calendar-timer.js')
    worker.onmessage = (e) => wakes.get(e.data?.id)?.()
    worker.onerror = () => (timerWorker = null) // the page timer below still runs
    timerWorker = worker
  } catch {}
  return timerWorker
}

/**
 * Call `fn` once at `at` (ms epoch), on time also in a hidden tab, where browsers slow page
 * timers to about one a minute. A page timer runs alongside in case the worker cannot start.
 * Returns the cancel function.
 */
export function wakeAt(at: number, fn: () => void): () => void {
  const id = ++timerId
  let timeout: ReturnType<typeof setTimeout>
  const cancel = () => {
    if (!wakes.delete(id)) return
    clearTimeout(timeout)
    timerWorker?.postMessage({ id })
  }
  const run = () => {
    cancel()
    fn()
  }
  // Never early, and at most an hour at a time: setTimeout overflows past 24.8 days.
  const arm = () => {
    const wait = at - Date.now()
    if (wait <= 0 && timeout !== undefined) return run()
    timeout = setTimeout(arm, Math.min(Math.max(0, wait), 3600_000))
  }
  wakes.set(id, run)
  arm()
  getTimerWorker()?.postMessage({ id, at })
  return cancel
}

// ── Alert outbox ────────────────────────────────────────────────────────────

export type AlertLogPayload = { text: string; event: string; metadata: Record<string, any> }
export type OutboxRow = { key: string; queuedAt: number; payload: AlertLogPayload }

const OUTBOX_KEY = 'lot_calendar_alert_outbox'
const OUTBOX_MAX = 100
const OUTBOX_TTL_MS = 7 * 24 * 3600 * 1000

/** Holds rows only when localStorage is unavailable or full. */
const memoryOutbox = new Map<string, OutboxRow>()

function readStoredOutbox(): OutboxRow[] {
  try {
    const arr = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]')
    return Array.isArray(arr)
      ? arr.filter((r) => typeof r?.key === 'string' && r.payload?.metadata?.entryId)
      : []
  } catch {
    return []
  }
}

/**
 * Alerts shown but not yet confirmed in the Log. A row leaves only once the
 * server accepts it, so a dropped connection or a reload never loses the record.
 * Re-sending is safe: the server keeps one row per alert.
 */
export function readOutbox(now = Date.now()): OutboxRow[] {
  return [...readStoredOutbox(), ...memoryOutbox.values()].filter(
    (r) => now - r.queuedAt < OUTBOX_TTL_MS
  )
}

export function queueAlertLog(row: OutboxRow): void {
  try {
    const rows = readStoredOutbox().filter(
      (r) => r.key !== row.key && row.queuedAt - r.queuedAt < OUTBOX_TTL_MS
    )
    localStorage.setItem(OUTBOX_KEY, JSON.stringify([...rows, row].slice(-OUTBOX_MAX)))
  } catch {
    memoryOutbox.set(row.key, row)
  }
}

export function clearAlertLog(key: string): void {
  memoryOutbox.delete(key)
  try {
    localStorage.setItem(
      OUTBOX_KEY,
      JSON.stringify(readStoredOutbox().filter((r) => r.key !== key))
    )
  } catch {}
}

// ── Unacknowledged alerts ───────────────────────────────────────────────────

export type OpenAlert = { key: string; firedAt: number }

export const OPEN_ALERTS_KEY = 'lot_calendar_open_alerts'

/**
 * FLASH / MISSED alerts still waiting for ACK. Persisted because the app reloads
 * itself after every deploy, and a fired alert never fires twice — without this
 * the reload would silently swallow it.
 */
export function readOpenAlerts(now = Date.now()): OpenAlert[] {
  try {
    const arr = JSON.parse(localStorage.getItem(OPEN_ALERTS_KEY) || '[]')
    return Array.isArray(arr)
      ? arr.filter((r) => typeof r?.key === 'string' && now - r.firedAt < OUTBOX_TTL_MS)
      : []
  } catch {
    return []
  }
}

function writeOpenAlerts(rows: OpenAlert[]): void {
  try {
    localStorage.setItem(OPEN_ALERTS_KEY, JSON.stringify(rows.slice(-OUTBOX_MAX)))
  } catch {}
}

export function holdOpenAlert(row: OpenAlert): void {
  writeOpenAlerts([...readOpenAlerts().filter((r) => r.key !== row.key), row])
}

export function releaseOpenAlert(key: string): void {
  writeOpenAlerts(readOpenAlerts().filter((r) => r.key !== key))
}
