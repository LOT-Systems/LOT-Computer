/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import dayjs from '#client/utils/dayjs'
import { me, usersOnline } from './state'

/**
 * Widget usage — counts clicks on Block controls, per user per day, and files
 * one SITREP to the Log for each finished day. Weather, position and local
 * time are attached by the server (log.context), like any other log.
 *
 * Counts stay out of the intention engine: a click on "Temperature:" says
 * nothing about mood and must not crowd out real signals.
 */

type DayUsage = { date: string; counts: Record<string, number>; firstAt: string; lastAt: string }

const storageKey = (userId: string) => `widget-usage-${userId}`

function read(userId: string): DayUsage[] {
  try {
    const days = JSON.parse(localStorage.getItem(storageKey(userId)) || '[]')
    return Array.isArray(days) ? days : []
  } catch {
    return []
  }
}

function write(userId: string, days: DayUsage[]) {
  try {
    // A week is plenty: older days only pile up if every flush failed
    localStorage.setItem(storageKey(userId), JSON.stringify(days.slice(-7)))
  } catch {}
}

/** Count one interaction with the widget control labelled `label`. */
export function trackWidgetUse(label: string): void {
  const userId = me.get()?.id
  const widget = label.replace(/:\s*$/, '').trim()
  if (!userId || !widget) return

  const now = dayjs()
  const date = now.format('YYYY-MM-DD')
  const days = read(userId)
  let today = days.find((d) => d.date === date)
  if (!today) {
    today = { date, counts: {}, firstAt: now.format('HHmm'), lastAt: '' }
    days.push(today)
  }
  today.counts[widget] = (today.counts[widget] || 0) + 1
  today.lastAt = now.format('HHmm')
  write(userId, days)
}

let isFlushing = false

/** File a SITREP for every finished day. Days that fail to post are kept. */
export async function flushWidgetUsage(): Promise<void> {
  const userId = me.get()?.id
  if (!userId || isFlushing) return
  isFlushing = true
  try {
    // Every open tab flushes on focus; the lock stops two tabs filing the same day
    if (navigator.locks) await navigator.locks.request(storageKey(userId), () => fileFinishedDays(userId))
    else await fileFinishedDays(userId)
  } catch {
    // Offline — the days stay stored and go out on the next flush
  } finally {
    isFlushing = false
  }
}

async function fileFinishedDays(userId: string): Promise<void> {
  const today = dayjs().format('YYYY-MM-DD')
  for (const day of read(userId).filter((d) => d.date < today)) {
    const ranked = Object.entries(day.counts).sort((a, b) => b[1] - a[1])
    const actions = ranked.reduce((sum, [, n]) => sum + n, 0)
    const top = ranked.slice(0, 3).map(([name, n]) => `${name} ${n}`).join(', ')
    const res = await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'widget_sitrep',
        text: `SITREP ${day.date}. ${actions} actions, ${ranked.length} widgets. Most used: ${top}.`,
        metadata: { ...day, actions, usersOnline: usersOnline.get() },
      }),
    })
    if (!res.ok) return
    write(userId, read(userId).filter((d) => d.date !== day.date))
  }
}
