/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Widget usage log
 *
 * Counts how often each widget is used per day, plus any slow response, and
 * files one SITREP per completed day to the Log. One quiet entry a day, not a
 * stream. Only names and counts are kept: never what the user typed or chose.
 *
 * Pure of React and stores so it can be tested on its own.
 */

export type WidgetUsage = { actions: number; slow: number; maxMs: number }

export type SitrepContext = {
  sky?: string | null
  tempC?: number | null
  humidity?: number | null
  usersOnline?: number | null
}

export type UsageDay = {
  userId: string
  date: string // local YYYY-MM-DD
  lastAt: string // local HH:mm of the last action
  widgets: Record<string, WidgetUsage>
  context: SitrepContext
}

const TODAY_KEY = 'widget-usage'
const PENDING_KEY = 'widget-usage-pending'
export const SLOW_MS = 200

const pad = (n: number) => String(n).padStart(2, '0')
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked: usage counts are not worth interrupting anyone for
  }
}

/** Today's record; a record from an earlier day is moved to the pending queue. */
function openDay(userId: string, now: Date): UsageDay {
  const date = localDate(now)
  const day = read<UsageDay | null>(TODAY_KEY, null)
  if (day && day.userId === userId && day.date === date) return day
  if (day && totalActions(day) > 0) {
    write(PENDING_KEY, [...read<UsageDay[]>(PENDING_KEY, []), day].slice(-14))
  }
  const fresh: UsageDay = { userId, date, lastAt: '', widgets: {}, context: {} }
  write(TODAY_KEY, fresh)
  return fresh
}

export function trackWidgetAction(
  userId: string,
  widget: string,
  context: SitrepContext = {},
  now = new Date()
): void {
  const day = openDay(userId, now)
  const entry = day.widgets[widget] ?? { actions: 0, slow: 0, maxMs: 0 }
  day.widgets[widget] = { ...entry, actions: entry.actions + 1 }
  day.lastAt = `${pad(now.getHours())}:${pad(now.getMinutes())}`
  day.context = context
  write(TODAY_KEY, day)
}

export function trackWidgetLag(userId: string, widget: string, ms: number, now = new Date()): void {
  if (ms < SLOW_MS) return
  const day = openDay(userId, now)
  const entry = day.widgets[widget] ?? { actions: 0, slow: 0, maxMs: 0 }
  day.widgets[widget] = {
    ...entry,
    slow: entry.slow + 1,
    maxMs: Math.max(entry.maxMs, Math.round(ms)),
  }
  write(TODAY_KEY, day)
}

export function totalActions(day: UsageDay): number {
  return Object.values(day.widgets).reduce((sum, w) => sum + w.actions, 0)
}

export function getUsageToday(userId: string, now = new Date()): UsageDay {
  return openDay(userId, now)
}

export function formatSitrep(day: UsageDay): string {
  const ranked = Object.entries(day.widgets)
    .filter(([, w]) => w.actions > 0)
    .sort(([, a], [, b]) => b.actions - a.actions)
  const { sky, tempC, humidity, usersOnline } = day.context
  const wx = [
    sky,
    tempC != null ? `${Math.round(tempC)}°C` : null,
    humidity != null ? `${humidity}%` : null,
  ].filter(Boolean)
  const slow = Object.entries(day.widgets).filter(([, w]) => w.slow > 0)
  return [
    `SITREP ${day.date} ${day.lastAt}`.trim(),
    wx.length ? `WX: ${wx.join(' · ')}` : null,
    usersOnline != null ? `NET: ${usersOnline} online` : null,
    `ACT: ${ranked.slice(0, 5).map(([name, w]) => `${name} ${w.actions}`).join(' · ')}`,
    `TOT: ${totalActions(day)} actions · ${ranked.length} widgets`,
    slow.length
      ? `LAG: ${slow.map(([name, w]) => `${name} ${w.maxMs}ms`).join(' · ')}`
      : 'LAG: none',
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * File every completed day. A day leaves the queue before its request and
 * returns to it on failure, so two open tabs do not file the same day twice.
 */
export async function filePendingSitreps(
  userId: string,
  post: (body: { text: string; event: string; metadata: Record<string, any> }) => Promise<unknown>,
  now = new Date()
): Promise<number> {
  openDay(userId, now)
  const queue = read<UsageDay[]>(PENDING_KEY, [])
  // Days belonging to another account on this device stay put for that account.
  const mine = queue.filter((d) => d.userId === userId)
  if (mine.length === 0) return 0
  write(PENDING_KEY, queue.filter((d) => d.userId !== userId))

  let filed = 0
  for (const day of mine) {
    try {
      await post({
        text: formatSitrep(day),
        event: 'widget_usage',
        metadata: {
          date: day.date,
          lastAt: day.lastAt,
          widgets: day.widgets,
          totalActions: totalActions(day),
          context: day.context,
        },
      })
      filed++
    } catch {
      write(PENDING_KEY, [...read<UsageDay[]>(PENDING_KEY, []), day])
    }
  }
  return filed
}
