/**
 * LOT SYSTEMS CORPORATION
 * Made in the USA | brand.lot-systems.com
 *
 * LOT·PAGER "Pager Pulse": autonomous, self-care notifications for the pager screen.
 * Spec: docs/hardware/LOT-PAGER-04-API-CONNECTOR.md §6 · docs/hardware/LOT-PAGER-08-SENSORS-CAMERA.md
 *
 * Pure and deterministic (no AI call, no I/O). device-api.ts runs it lazily when a device
 * polls /inbox, so no extra scheduled job is needed and nothing fires for users without a device.
 * Every line fits the 48-char pager budget.
 */

export type PulseTelemetry = {
  humidity?: number
  gasKOhm?: number
  pressureHpa?: number
}

export type PulseInput = {
  /** Local wall-clock hour of the user, 0–23. */
  localHour: number
  /** Local date, YYYY-MM-DD. */
  localDate: string
  /** Latest sensor values reported by the device (BME688). */
  telemetry?: PulseTelemetry
  /** Pulse keys already sent; used to fire each slot once per day. */
  sentKeys?: string[]
}

export type Pulse = { key: string; text: string; kind: 'rhythm' | 'air' }

/** Daily rhythm: [startHour, endHour) → line. Short, imperative and calm, in the LOT voice. */
export const PULSE_RHYTHM: Array<{ slot: string; from: number; to: number; text: string }> = [
  { slot: 'morning', from: 7, to: 10, text: 'Coffee time!' },
  { slot: 'midday', from: 12, to: 14, text: 'Water. Stand up. Look far.' },
  { slot: 'afternoon', from: 15, to: 17, text: 'Walk ten minutes. Find light.' },
  { slot: 'evening', from: 21, to: 23, text: 'Screens down. Log one line.' },
]

/**
 * Indoor-air thresholds for the BME688. Temperature is not used here because the
 * steel body is warmed by the hand and pocket, so the reading is not room temperature.
 */
export const AIR_DRY_HUMIDITY = 30 // %RH
export const AIR_HEAVY_GAS_KOHM = 20 // lower resistance means more VOCs

export function composePagerPulse(input: PulseInput): Pulse | null {
  const sent = new Set(input.sentKeys || [])
  const hour = Math.floor(input.localHour)
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null

  // 1. Air first: an actionable sensor event outranks the rhythm. At most one per 4-hour block.
  const t = input.telemetry || {}
  const block = Math.floor(hour / 4)
  if (hour >= 7 && hour < 23) {
    if (typeof t.gasKOhm === 'number' && t.gasKOhm > 0 && t.gasKOhm < AIR_HEAVY_GAS_KOHM) {
      const key = `air:${input.localDate}:${block}`
      if (!sent.has(key)) return { key, text: 'Air is heavy. Open a window.', kind: 'air' }
    }
    if (typeof t.humidity === 'number' && t.humidity > 0 && t.humidity < AIR_DRY_HUMIDITY) {
      const key = `dry:${input.localDate}:${block}`
      if (!sent.has(key)) return { key, text: 'Dry air. Drink water.', kind: 'air' }
    }
  }

  // 2. Rhythm: one line per slot per day.
  const slot = PULSE_RHYTHM.find((s) => hour >= s.from && hour < s.to)
  if (!slot) return null
  const key = `${slot.slot}:${input.localDate}`
  if (sent.has(key)) return null
  return { key, text: slot.text, kind: 'rhythm' }
}

/** Local hour and date for an IANA time zone. Falls back to UTC when the zone is missing or invalid. */
export function localClock(timeZone: string | null | undefined, now = new Date()) {
  let tz = 'UTC'
  if (timeZone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone })
      tz = timeZone
    } catch {
      tz = 'UTC'
    }
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '00'
  return { localDate: `${get('year')}-${get('month')}-${get('day')}`, localHour: Number(get('hour')) }
}

/** Keep the sent-key list small: only today's and yesterday's keys survive. */
export function prunePulseKeys(keys: string[], localDate: string, max = 24): string[] {
  const y = new Date(`${localDate}T12:00:00Z`)
  y.setUTCDate(y.getUTCDate() - 1)
  const yesterday = y.toISOString().slice(0, 10)
  return keys.filter((k) => k.includes(localDate) || k.includes(yesterday)).slice(-max)
}
