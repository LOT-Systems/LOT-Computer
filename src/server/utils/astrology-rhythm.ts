/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { literal, Op } from 'sequelize'
import { Log } from '#server/models/log'
import { getEffectiveTimeZone } from '#server/utils/time-zone'
import {
  AstroLogEntry,
  AstroRhythm,
  PERSONAL_EVENTS,
  buildAstroRhythm,
  getAmbientReading,
} from '#shared/utils/astrology'

/** Upper bound on entries read per request. */
export const RHYTHM_MAX_ENTRIES = 20000

/**
 * The user's astrology rhythm over their full history. /api/logs stops at the
 * latest 500 rows, most of which can be system events. This reads only entries
 * the user made, and only the columns the readers need: note text never leaves
 * the database beyond its first non-blank character (enough to skip drafts).
 */
export async function getAstroRhythm(
  user: { id: string; timeZone?: string | null; hideActivityLogs?: boolean | null },
  now: Date = new Date(),
  maxEntries = RHYTHM_MAX_ENTRIES
): Promise<AstroRhythm> {
  const rows = (await Log.findAll({
    attributes: [
      'id',
      'event',
      'createdAt',
      'context',
      [literal(`left(btrim("text", E' \\n\\r\\t'), 1)`), 'text'],
      [literal(`"metadata"->>'emotionalState'`), 'emotionalState'],
    ],
    where: {
      userId: user.id,
      // Same privacy setting /api/logs honours: activity hidden means notes only.
      event: user.hideActivityLogs ? 'note' : { [Op.in]: [...PERSONAL_EVENTS] },
    },
    order: [['createdAt', 'DESC']],
    limit: maxEntries + 1,
    raw: true,
  })) as unknown as Array<AstroLogEntry & { emotionalState: string | null }>

  const entries = rows.slice(0, maxEntries).map(({ emotionalState, ...row }) => ({
    ...row,
    metadata: { emotionalState },
  }))
  return buildAstroRhythm(entries, getAmbientReading(now, getEffectiveTimeZone(user)), rows.length <= maxEntries)
}
