/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert state.
 *  - $calendarAlerts      queue of alerts on screen (newest last), until ACK
 *  - $calendarAlertsArmed user pref: chirp + browser notifications (in-app banner is always on)
 *  - fired-key ledger     localStorage, shared across tabs, so two open tabs
 *                         never double-fire or double-log the same alert
 */

import { atom } from 'nanostores'
import { persistentAtom } from '@nanostores/persistent'
import type { DueAlert } from '#client/utils/calendar'

export type ActiveAlert = DueAlert & { firedAt: number }

export const $calendarAlerts = atom<ActiveAlert[]>([])

export const $calendarAlertsArmed = persistentAtom<boolean>('lot:calendar:armed', false, {
  encode: JSON.stringify,
  decode: (v) => {
    try { return JSON.parse(v) === true } catch { return false }
  },
})

const LEDGER_KEY = 'lot:calendar:fired'
const LEDGER_MAX = 300
/** In-memory mirror so dedupe still holds when localStorage is blocked. */
const sessionFired = new Set<string>()

export function readFiredLedger(): Set<string> {
  const out = new Set<string>(sessionFired)
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    const arr = raw ? JSON.parse(raw) : []
    if (Array.isArray(arr)) arr.forEach((k) => typeof k === 'string' && out.add(k))
  } catch {
    /* storage blocked */
  }
  return out
}

export function markFired(key: string): void {
  sessionFired.add(key)
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    const arr: string[] = Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string') : []
    if (!arr.includes(key)) arr.push(key)
    localStorage.setItem(LEDGER_KEY, JSON.stringify(arr.slice(-LEDGER_MAX)))
  } catch {
    /* storage blocked — server-side calendar_alert logs still dedupe */
  }
}

export function pushAlert(alert: DueAlert): void {
  const queue = $calendarAlerts.get()
  if (queue.some((a) => a.key === alert.key)) return
  $calendarAlerts.set([...queue, { ...alert, firedAt: Date.now() }])
}

export function ackAlert(key: string): void {
  $calendarAlerts.set($calendarAlerts.get().filter((a) => a.key !== key))
}

/** Drop every queued alert belonging to an entry (after DONE / CANCEL). */
export function clearEntryAlerts(entryId: string): void {
  $calendarAlerts.set($calendarAlerts.get().filter((a) => a.entryId !== entryId))
}

/** Two short square-wave pips. Silently no-ops when audio is blocked. */
export function chirp(urgent: boolean): void {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx: AudioContext = new Ctx()
    const pips = urgent ? [0, 0.18, 0.36] : [0, 0.18]
    pips.forEach((offset) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = urgent ? 1320 : 880
      gain.gain.value = 0.04
      osc.connect(gain)
      gain.connect(ctx.destination)
      const t = ctx.currentTime + offset
      osc.start(t)
      osc.stop(t + 0.09)
    })
    setTimeout(() => ctx.close().catch(() => {}), 1000)
  } catch {
    /* no audio */
  }
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported'
  try {
    if (Notification.permission === 'default') return await Notification.requestPermission()
    return Notification.permission
  } catch {
    return 'denied'
  }
}

export function systemNotify(title: string, body: string, tag: string): void {
  try {
    if (!notificationsSupported() || Notification.permission !== 'granted') return
    const n = new Notification(title, { body, tag, silent: true })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {
    /* some mobile browsers only allow notifications from a service worker */
  }
}
