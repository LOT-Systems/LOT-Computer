/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import type { Log, User } from '#shared/types'
import dayjs from '#server/utils/dayjs'

export interface Achievement {
  id: string
  title: string
  description: string
  unlocked: boolean
  unlockedAt: string | null
  category: 'exploration' | 'consistency' | 'depth' | 'connection' | 'courage' | 'care' | 'romance'
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  icon: string
}

export interface StoryArc {
  chapter: number
  title: string
  narrative: string
  activeQuests: Quest[]
  milestones: Milestone[]
}

export interface Quest {
  id: string
  title: string
  description: string
  progress: number // 0-100
  complete: boolean
  reward: string // What unlocks when complete
  category: 'daily' | 'weekly' | 'growth' | 'mastery'
}

export interface Milestone {
  level: number
  title: string
  reached: boolean
  reachedAt: string | null
  narrative: string
}

export interface UserNarrative {
  archetype: string // From existing profile data
  currentLevel: number // 1-100 based on engagement
  storyline: string // Current chapter narrative
  achievements: Achievement[]
  currentArc: StoryArc
  totalXP: number
  nextMilestone: Milestone | null
}

/**
 * Calculate user level from total activity
 */
function calculateLevel(totalActivities: number): number {
  // Level curve: 1-10 (beginner), 11-30 (explorer), 31-60 (practitioner), 61-90 (master), 91-100 (sage)
  if (totalActivities < 10) return Math.floor(totalActivities) + 1
  if (totalActivities < 50) return Math.floor(10 + (totalActivities - 10) / 2)
  if (totalActivities < 150) return Math.floor(30 + (totalActivities - 50) / 4)
  if (totalActivities < 500) return Math.floor(60 + (totalActivities - 150) / 12)
  return Math.min(100, Math.floor(90 + (totalActivities - 500) / 50))
}

/** Everything the achievements and quests are computed from. */
export const NARRATIVE_EVENTS = [
  'emotional_checkin',
  'answer',
  'chat_message',
  'note',
  'self_care_complete',
  'self_care_completed',
]

/** What the engine reads of a record. */
export type NarrativeLog = Pick<Log, 'event' | 'text' | 'createdAt'>

/** The empty row the Log keeps ready for the next entry. Not an activity. */
const isBlankNote = (l: NarrativeLog) => l.event === 'note' && !(l.text || '').trim()

/** Calendar day where the operator lives. */
function localDay(at: Date, timeZone?: string | null): string {
  if (timeZone) {
    try {
      return dayjs(at).tz(timeZone).format('YYYY-MM-DD')
    } catch {} // unknown zone name
  }
  return dayjs(at).format('YYYY-MM-DD')
}

/**
 * Define all achievements. `logs` must be oldest first, so that the Nth
 * record is the one that earned an achievement for N of them.
 */
function defineAchievements(logs: NarrativeLog[], timeZone?: string | null): Achievement[] {
  // Count different activity types
  const checkIns = logs.filter(l => l.event === 'emotional_checkin')
  const answers = logs.filter(l => l.event === 'answer')
  const chatMessages = logs.filter(l => l.event === 'chat_message')
  const plans = logs.filter(l => l.event === 'plan_set')
  const notes = logs.filter(l => l.event === 'note')

  const selfCare = logs.filter(l => l.event === 'self_care_complete' || l.event === 'self_care_completed')

  const earnedAt = (records: NarrativeLog[], count: number) =>
    records.length >= count ? records[count - 1].createdAt.toISOString() : null
  const streaks = findStreaks(checkIns, timeZone)
  const streakAt = (days: number) => streaks[days - 1]?.toISOString() ?? null

  // Detect romantic mentions
  const romanticNotes = notes.filter(n => {
    const text = (n.text || '').toLowerCase()
    return text.includes('love') || text.includes('partner') || text.includes('intimacy')
  })

  const achievements: Achievement[] = [
    // Exploration achievements
    {
      id: 'first_checkin',
      title: 'First Breath',
      description: 'Your first emotional check-in',
      unlocked: checkIns.length >= 1,
      unlockedAt: earnedAt(checkIns, 1),
      category: 'exploration',
      rarity: 'common',
      icon: 'Spring'
    },
    {
      id: 'first_answer',
      title: 'Mirror Gazer',
      description: 'Answered your first memory question',
      unlocked: answers.length >= 1,
      unlockedAt: earnedAt(answers, 1),
      category: 'exploration',
      rarity: 'common',
      icon: 'Reflection Pool'
    },
    {
      id: 'community_voice',
      title: 'Community Voice',
      description: 'Shared your first message with the community',
      unlocked: chatMessages.length >= 1,
      unlockedAt: earnedAt(chatMessages, 1),
      category: 'connection',
      rarity: 'uncommon',
      icon: 'Current'
    },

    // Consistency achievements
    {
      id: 'week_warrior',
      title: 'Week Warrior',
      description: 'Checked in 7 days in a row',
      unlocked: streakAt(7) !== null,
      unlockedAt: streakAt(7),
      category: 'consistency',
      rarity: 'uncommon',
      icon: 'Rapids'
    },
    {
      id: 'moon_cycle',
      title: 'Moon Cycle',
      description: '30 consecutive days of practice',
      unlocked: streakAt(30) !== null,
      unlockedAt: streakAt(30),
      category: 'consistency',
      rarity: 'rare',
      icon: 'Tidal Cycle'
    },
    {
      id: 'unwavering',
      title: 'Unwavering',
      description: '100 days of continuous practice',
      unlocked: streakAt(100) !== null,
      unlockedAt: streakAt(100),
      category: 'consistency',
      rarity: 'epic',
      icon: 'Constellation'
    },

    // Depth achievements
    {
      id: 'deep_diver',
      title: 'Deep Diver',
      description: 'Answered 50 memory questions',
      unlocked: answers.length >= 50,
      unlockedAt: earnedAt(answers, 50),
      category: 'depth',
      rarity: 'rare',
      icon: 'Deep Water'
    },
    {
      id: 'self_scholar',
      title: 'Self Scholar',
      description: 'Answered 100 memory questions',
      unlocked: answers.length >= 100,
      unlockedAt: earnedAt(answers, 100),
      category: 'depth',
      rarity: 'epic',
      icon: 'Archive'
    },
    {
      id: 'soul_cartographer',
      title: 'Soul Cartographer',
      description: 'Answered 250 memory questions',
      unlocked: answers.length >= 250,
      unlockedAt: earnedAt(answers, 250),
      category: 'depth',
      rarity: 'legendary',
      icon: 'Cartography'
    },

    // Connection achievements
    {
      id: 'bridge_builder',
      title: 'Bridge Builder',
      description: 'Sent 20 community messages',
      unlocked: chatMessages.length >= 20,
      unlockedAt: earnedAt(chatMessages, 20),
      category: 'connection',
      rarity: 'uncommon',
      icon: 'Archway'
    },

    // Romance achievements
    {
      id: 'heart_tender',
      title: 'Heart Tender',
      description: 'Acknowledged romantic connection in your practice',
      unlocked: romanticNotes.length >= 1,
      unlockedAt: earnedAt(romanticNotes, 1),
      category: 'romance',
      rarity: 'uncommon',
      icon: 'Heart Chamber'
    },
    {
      id: 'intimacy_keeper',
      title: 'Intimacy Keeper',
      description: 'Regularly tending to romantic connection',
      unlocked: romanticNotes.length >= 10,
      unlockedAt: earnedAt(romanticNotes, 10),
      category: 'romance',
      rarity: 'rare',
      icon: 'Sanctuary'
    },

    // Care achievements
    {
      id: 'gentle_with_self',
      title: 'Gentle With Self',
      description: 'Practiced self-care 10 times',
      unlocked: selfCare.length >= 10,
      unlockedAt: earnedAt(selfCare, 10),
      category: 'care',
      rarity: 'uncommon',
      icon: 'Warm Bath'
    },

    // Courage achievements
    {
      id: 'truth_speaker',
      title: 'Truth Speaker',
      description: 'Logged 50 honest entries',
      unlocked: notes.length >= 50,
      unlockedAt: earnedAt(notes, 50),
      category: 'courage',
      rarity: 'rare',
      icon: 'Resonance Hall'
    }
  ]

  return achievements
}

/**
 * When each streak length was first reached: [0] is one day, [6] is seven
 * calendar days in a row. Any run in the record counts, not only the current
 * one, so an achievement once earned is never taken back.
 */
function findStreaks(checkIns: NarrativeLog[], timeZone?: string | null): Date[] {
  const reached: Date[] = []
  let run = 0
  let previous = ''
  for (const { createdAt } of checkIns) {
    const day = localDay(createdAt, timeZone)
    if (day === previous) continue
    run = previous && dayjs.utc(day).diff(dayjs.utc(previous), 'day') === 1 ? run + 1 : 1
    if (run > reached.length) reached.push(createdAt)
    previous = day
  }
  return reached
}

/**
 * Generate story arc based on user progress
 */
function generateStoryArc(level: number, logs: NarrativeLog[], timeZone?: string | null): StoryArc {
  const checkIns = logs.filter(l => l.event === 'emotional_checkin')
  const answers = logs.filter(l => l.event === 'answer')

  // Determine chapter based on level — narrative and system co-evolve
  let chapter = 1
  let title = 'Awakening'
  let narrative = 'You have begun to notice yourself. Each signal you give teaches this system what to become. Together, the first structures take shape.'

  if (level >= 10) {
    chapter = 2
    title = 'Exploration'
    narrative = 'You explore your inner landscape while the system builds new pathways around your patterns. Connections form. A shared language emerges.'
  }

  if (level >= 30) {
    chapter = 3
    title = 'Integration'
    narrative = 'Your practice deepens and the system evolves with it. Moods, patterns, relationships — woven into architecture that reshapes itself from your experience.'
  }

  if (level >= 60) {
    chapter = 4
    title = 'Mastery'
    narrative = 'You speak the language of yourself fluently. The system has grown around your wisdom — self-built from thousands of honest signals.'
  }

  if (level >= 90) {
    chapter = 5
    title = 'Sage'
    narrative = 'You and this system have co-evolved. Practice is second nature, the architecture self-sustaining. What was built here embodies what was learned.'
  }

  // Generate quests based on current state
  const activeQuests: Quest[] = []

  // Daily quest: check-in
  const today = localDay(new Date(), timeZone)
  const todayCheckins = checkIns.filter(c => localDay(c.createdAt, timeZone) === today)
  activeQuests.push({
    id: 'daily_checkin',
    title: 'Today\'s Signal',
    description: 'Check in — your presence shapes what the system builds next',
    progress: todayCheckins.length > 0 ? 100 : 0,
    complete: todayCheckins.length > 0,
    reward: '+1 XP',
    category: 'daily'
  })

  // Growth quest: deeper reflection
  if (answers.length < 100) {
    activeQuests.push({
      id: 'reflection_journey',
      title: 'Reflection Journey',
      description: 'Answer 100 memory questions — each one deepens the self-building architecture',
      progress: Math.floor((answers.length / 100) * 100),
      complete: answers.length >= 100,
      reward: 'Self Scholar achievement',
      category: 'growth'
    })
  }

  // Milestones — each marks a phase of co-evolution
  const milestones: Milestone[] = [
    {
      level: 10,
      title: 'Explorer',
      reached: level >= 10,
      reachedAt: level >= 10 ? dayjs().toISOString() : null,
      narrative: 'No longer a beginner. The system has begun to self-assemble around your exploration.'
    },
    {
      level: 30,
      title: 'Practitioner',
      reached: level >= 30,
      reachedAt: level >= 30 ? dayjs().toISOString() : null,
      narrative: 'Practice embedded. The architecture now evolves from your habits.'
    },
    {
      level: 60,
      title: 'Master',
      reached: level >= 60,
      reachedAt: level >= 60 ? dayjs().toISOString() : null,
      narrative: 'Mastery reached. The system you helped build now mirrors your depth.'
    },
    {
      level: 90,
      title: 'Sage',
      reached: level >= 90,
      reachedAt: level >= 90 ? dayjs().toISOString() : null,
      narrative: 'Sage. You and this self-evolving system are indistinguishable from one another.'
    }
  ]

  return {
    chapter,
    title,
    narrative,
    activeQuests,
    milestones
  }
}

/**
 * Generate complete user narrative.
 *
 * `total` is the number of activities on record, for callers that load only
 * NARRATIVE_EVENTS. Without it, `logs` is taken as the whole record.
 */
export function generateUserNarrative(user: User, logs: NarrativeLog[], total?: number): UserNarrative {
  const record = logs
    .filter(l => !isBlankNote(l))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
  const totalActivities = total ?? record.length
  const currentLevel = calculateLevel(totalActivities)
  const achievements = defineAchievements(record, user.timeZone)
  const currentArc = generateStoryArc(currentLevel, record, user.timeZone)

  // Find next milestone
  const nextMilestone = currentArc.milestones.find(m => !m.reached) || null

  // Calculate XP (1 XP per activity)
  const totalXP = totalActivities

  // Get archetype from user metadata
  const archetype = user.metadata?.archetype || 'The Explorer'

  return {
    archetype,
    currentLevel,
    storyline: currentArc.narrative,
    achievements,
    currentArc,
    totalXP,
    nextMilestone
  }
}
