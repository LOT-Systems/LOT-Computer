/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Astrology v11 (2026-12-28): the browser's time zone, sent with each request
 * and used only when the profile has none. Kept beside the user object for the
 * length of the request: never written to the profile, which stays the user's
 * own setting. A saved profile zone always wins.
 */
const deviceZones = new WeakMap<object, string>()

/** An IANA zone name this runtime knows, or null for anything else. */
export function parseTimeZone(value: unknown): string | null {
  if (typeof value !== 'string' || !/^[A-Za-z][A-Za-z0-9_+\-/]{1,63}$/.test(value)) return null
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return value
  } catch {
    return null
  }
}

export function rememberDeviceTimeZone(user: object, header: unknown): void {
  const zone = parseTimeZone(header)
  if (zone) deviceZones.set(user, zone)
}

/** Profile zone, else the device zone of this request, else null. */
export function getEffectiveTimeZone(user: { timeZone?: string | null }): string | null {
  return user.timeZone || deviceZones.get(user) || null
}
