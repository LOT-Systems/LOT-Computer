/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'
import type { AlertStage, EntryType } from '#client/utils/calendar'

export type ActiveAlert = {
  key: string
  entryId: string
  stage: AlertStage
  priority: 'FLASH' | 'IMMEDIATE' | 'ROUTINE'
  type: EntryType
  text: string
  date: string
  time: string | null
  firedAt: number
}

/** Alerts currently on screen (newest last). */
export const $calendarAlerts = atom<ActiveAlert[]>([])

export function pushCalendarAlert(alert: ActiveAlert) {
  const list = $calendarAlerts.get().filter(a => a.entryId !== alert.entryId)
  // Max 3 on screen — oldest drops first.
  $calendarAlerts.set([...list, alert].slice(-3))
}

export function dismissCalendarAlert(key: string) {
  $calendarAlerts.set($calendarAlerts.get().filter(a => a.key !== key))
}

// ── Local fired-key ledger ────────────────────────────────────────────────
// Server logs are the source of truth across devices; this ledger covers the
// window before /api/logs refetches and keeps multiple tabs from double-firing.

const LEDGER_KEY = 'lot.calendar.alerts.v1'
const LEDGER_TTL_MS = 14 * 24 * 60 * 60 * 1000

function readLedger(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function ledgerHas(key: string): boolean {
  return key in readLedger()
}

export function ledgerKeys(): Set<string> {
  return new Set(Object.keys(readLedger()))
}

/** Claim keys; returns only those this tab newly claimed. */
export function ledgerClaim(keys: string[], now = Date.now()): string[] {
  const ledger = readLedger()
  const claimed: string[] = []
  for (const k of keys) {
    if (k in ledger) continue
    ledger[k] = now
    claimed.push(k)
  }
  for (const k of Object.keys(ledger)) {
    if (now - ledger[k] > LEDGER_TTL_MS) delete ledger[k]
  }
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger))
  } catch {
    // Storage unavailable — server-side dedupe still applies.
  }
  return claimed
}
