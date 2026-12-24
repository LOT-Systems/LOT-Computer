/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/** Database side of Log Story. All the reasoning is in log-story.ts. */

import { Op } from 'sequelize'
import { models } from '../models/index.js'
import {
  MACHINE_TEXT_EVENTS,
  STORY_CHAPTER_EVENTS,
  STORY_PERIOD_DAYS,
  STORY_SOURCE_EVENTS,
  describeSignals,
  detectSignals,
  toMoments,
  type StoryPeriod,
} from '#server/utils/log-story'

const MAX_STORY_LOGS = 4000

/** This period plus the one before it, which signals are measured against. */
export async function loadStoryRecord(userId: string, period: StoryPeriod, now: Date) {
  const since = new Date(now.getTime() - 2 * STORY_PERIOD_DAYS[period] * 24 * 60 * 60 * 1000)

  const logs = await models.Log.findAll({
    attributes: ['event', 'text', 'metadata', 'context', 'createdAt'],
    where: {
      userId,
      event: { [Op.in]: [...new Set([...STORY_SOURCE_EVENTS, ...STORY_CHAPTER_EVENTS, ...MACHINE_TEXT_EVENTS])] },
      // A note row can be created long before it is written (see momentTime)
      [Op.or]: [{ createdAt: { [Op.gte]: since } }, { updatedAt: { [Op.gte]: since } }],
    },
    order: [['createdAt', 'DESC']],
    limit: MAX_STORY_LOGS,
  })

  const chapters = logs
    .filter((l) => STORY_CHAPTER_EVENTS.includes(l.event) && l.text)
    .slice(0, 6)
    .reverse()
    .map((l) => ({ at: l.createdAt, text: l.text as string }))

  return { moments: toMoments(logs), chapters }
}

/**
 * What stood out in the last week's Log, for the Memory Engine to follow up
 * on. Empty when nothing did, which is most days.
 */
export async function getJournalSignals(userId: string, timeZone?: string | null): Promise<string[]> {
  const now = new Date()
  const { moments } = await loadStoryRecord(userId, 'week', now)
  return describeSignals(detectSignals(moments, 'week', now, timeZone))
}
