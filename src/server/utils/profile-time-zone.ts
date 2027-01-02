/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { User } from '#server/models/user'
import { parseTimeZone } from '#server/utils/time-zone'
import * as weather from '#server/utils/weather'

/** How long the whole lookup may take before it counts as failed. */
const LOOKUP_TIMEOUT_MS = 8000

/** The time zone of a city, or null if it cannot be found. */
export async function lookUpTimeZone(city: string, country: string): Promise<string | null> {
  const place = await weather.getCoordinates(city, country)
  if (!place) return null
  return parseTimeZone(place.timeZone) || parseTimeZone(await weather.getTimeZone(place.lat, place.lon))
}

/**
 * Astrology v16 (2027-01-02): sets the profile zone to that of the city just
 * saved. Returns true if the zone changed. Never throws.
 *
 * A failed lookup keeps the zone of someone who has not moved, and clears it
 * for someone who has: the old city's zone is wrong there, and without one the
 * device zone is used.
 */
export async function updateProfileTimeZone(
  user: User,
  moved: boolean,
  lookUp = lookUpTimeZone,
  timeoutMs = LOOKUP_TIMEOUT_MS
): Promise<boolean> {
  const { id, city, country, timeZone: previous } = user
  let timer: NodeJS.Timeout | undefined
  try {
    let found: string | null = null
    if (city && country) {
      try {
        found = await Promise.race([
          lookUp(city, country),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error('time zone lookup timed out')), timeoutMs)
          }),
        ])
      } catch (err: any) {
        console.error('Time zone lookup failed:', err?.message || err)
      }
    }
    if (found === (previous || null) || (!found && !moved)) return false

    // Only while this is still the saved city: a slow answer must not
    // overwrite the zone of a city saved after it.
    await User.update({ timeZone: found }, { where: { id, city: city ?? null, country: country ?? null } as any })
    // The caller's copy describes this change, so it gets this city's zone
    user.setDataValue('timeZone', found)
    user.changed('timeZone', false)
    return true
  } catch (err) {
    console.error('Error updating timezone:', err)
    return false
  } finally {
    clearTimeout(timer)
  }
}
