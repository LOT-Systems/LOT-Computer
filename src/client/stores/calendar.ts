/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'
import {
  CalAlert,
  CalAlertStage,
  CalEntry,
  entryTimestamp,
  localDateKey,
  T0_GRACE_MS,
} from '#client/utils/calendar'

/** Alerts currently on screen (newest last). Max 3 shown at once. */
export const calendarAlerts = atom<CalAlert[]>([])

export function pushCalendarAlert(alert: CalAlert) {
  const current = calendarAlerts.get()
  // A T-0 for the same entry supersedes its T-15 card.
  const filtered = current.filter(a => a.key !== alert.key && a.entryId !== alert.entryId)
  setAlerts([...filtered, alert].slice(-3))
}

export function dismissCalendarAlert(key: string) {
  setAlerts(calendarAlerts.get().filter(a => a.key !== key))
}

export function dismissCalendarAlertsFor(entryId: string) {
  setAlerts(calendarAlerts.get().filter(a => a.entryId !== entryId))
}

// Unacknowledged alerts survive a reload: only the identifying fields are
// stored; the entry itself is re-read from the ledger on restore.
const PENDING_KEY = 'lot:calendar:pending'
type PendingAlert = { key: string; entryId: string; stage: CalAlertStage; at: number }

function setAlerts(next: CalAlert[]) {
  calendarAlerts.set(next)
  try {
    const pending: PendingAlert[] = next.map(({ key, entryId, stage, at }) => ({ key, entryId, stage, at }))
    localStorage.setItem(PENDING_KEY, JSON.stringify(pending))
  } catch (_) {}
}

export function restorePendingCalendarAlerts(entries: CalEntry[], now: number) {
  let pending: PendingAlert[] = []
  try {
    pending = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]')
    if (!Array.isArray(pending)) pending = []
  } catch (_) {}
  const byId = new Map(entries.map(e => [e.id, e]))
  const restored: CalAlert[] = []
  for (const p of pending) {
    const entry = byId.get(p?.entryId)
    if (!entry || entry.status !== 'open') continue
    const target = entryTimestamp(entry)
    const relevant = entry.time ? now < target + T0_GRACE_MS : entry.date === localDateKey(now)
    if (!relevant) continue
    restored.push({ key: p.key, entryId: p.entryId, stage: p.stage, at: p.at, target, entry })
  }
  // Merge with anything that fired in this session before the ledger loaded.
  const live = calendarAlerts.get()
  const merged = [...restored.filter(r => !live.some(l => l.entryId === r.entryId)), ...live]
  setAlerts(merged.slice(-3))
}

// ---------------------------------------------------------------------------
// Local fire-guard. The server ledger (calendar_alert logs) is authoritative,
// but there is a window between firing and the log round-trip — and several
// tabs may be open. This localStorage map closes that window so an alert fires
// exactly once per device even if the network is slow or down.
// ---------------------------------------------------------------------------

const FIRED_KEY = 'lot:calendar:fired'
const FIRED_TTL_MS = 3 * 24 * 60 * 60 * 1000

export function readLocalFired(now = Date.now()): Record<string, number> {
  try {
    const raw = localStorage.getItem(FIRED_KEY)
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {}
    for (const k of Object.keys(map)) {
      if (typeof map[k] !== 'number' || now - map[k] > FIRED_TTL_MS) delete map[k]
    }
    return map
  } catch (_) {
    return {}
  }
}

export function markLocalFired(key: string, now = Date.now()) {
  try {
    const map = readLocalFired(now)
    map[key] = now
    localStorage.setItem(FIRED_KEY, JSON.stringify(map))
  } catch (_) {
    // Storage blocked — server ledger still de-duplicates after refetch.
  }
}
