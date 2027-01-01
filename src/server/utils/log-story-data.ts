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
  lastAsking,
  toChapters,
  toMoments,
  type StoryPeriod,
} from '#server/utils/log-story'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_STORY_LOGS = 4000
const MAX_CHAPTERS = 400

/** This period, the one before it (signals are measured against it), and earlier stories. */
export async function loadStoryRecord(userId: string, period: StoryPeriod, now: Date) {
  const stories = await models.Log.findAll({
    attributes: ['event', 'text', 'metadata', 'createdAt'],
    where: { userId, event: { [Op.in]: STORY_CHAPTER_EVENTS } },
    order: [['createdAt', 'DESC']],
    limit: MAX_CHAPTERS,
  })
  const chapters = toChapters(stories)

  // Reach back to the last question too, or "what was written next" would be
  // the first entry that happened to be loaded
  const asking = lastAsking(chapters)
  const since = new Date(Math.min(
    now.getTime() - 2 * STORY_PERIOD_DAYS[period] * DAY_MS,
    asking ? asking.at.getTime() : Infinity
  ))

  const logs = await models.Log.findAll({
    attributes: ['event', 'text', 'metadata', 'context', 'createdAt'],
    where: {
      userId,
      event: { [Op.in]: [...new Set([...STORY_SOURCE_EVENTS, ...MACHINE_TEXT_EVENTS])] },
      // A note row can be created long before it is written (see momentTime)
      [Op.or]: [{ createdAt: { [Op.gte]: since } }, { updatedAt: { [Op.gte]: since } }],
    },
    order: [['createdAt', 'DESC']],
    limit: MAX_STORY_LOGS,
  })

  let moments = toMoments(logs)
  if (logs.length === MAX_STORY_LOGS) {
    // The cap cut the earlier period short. Half a period would read as a
    // change in rhythm, so compare with nothing instead.
    const start = now.getTime() - STORY_PERIOD_DAYS[period] * DAY_MS
    moments = moments.filter((m) => m.at.getTime() >= start)
  }
  return { moments, chapters }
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
