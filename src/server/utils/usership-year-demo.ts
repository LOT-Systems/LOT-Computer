/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */
import { USERSHIP_DEPTH_MARK, USERSHIP_YEAR } from '#shared/constants/usership-year'
import type { UsershipDepth, UsershipYear } from '#shared/types'

/**
 * Demo Usership Year for /u/machiavelli — a finished twelve months.
 * Written by hand in the same voice and from the same lenses as
 * buildUsershipYear(), so the demo shows what a member would receive.
 */

type DemoMonth = {
  depth: UsershipDepth
  // activeDays, entries, words, checkIns, morningCheckIns, careActions, answers
  facts: [number, number, number, number, number, number, number]
  story: string
}

const MONTHS: DemoMonth[] = [
  { depth: 'light', facts: [9, 7, 640, 6, 4, 2, 18], story: 'You were here 9 days. You wrote 7 entries.' },
  { depth: 'steady', facts: [14, 12, 1480, 11, 3, 5, 26], story: 'You were here 14 days. You came most often in the evening. You wrote 12 entries.' },
  { depth: 'steady', facts: [17, 16, 2310, 14, 5, 8, 31], story: 'You were here 17 days. The word that kept returning was “fortune”. You came most often in the evening. You wrote 16 entries.' },
  { depth: 'steady', facts: [18, 15, 2190, 16, 9, 21, 29], story: 'You were here 18 days. You took care of yourself 21 times. The word that kept returning was “walk”. You came most often in the evening.' },
  { depth: 'deep', facts: [22, 21, 3260, 19, 10, 18, 34], story: 'You were here 22 days. The sky over most of it: light rain. You took care of yourself 18 times. The word that kept returning was “river”.' },
  { depth: 'deep', facts: [24, 23, 3890, 22, 14, 24, 33], story: 'You were here 24 days. Month 1 held 9 days. This one held 24. The sky over most of it: clear sky. You took care of yourself 24 times.' },
  { depth: 'deep', facts: [25, 26, 6120, 21, 13, 19, 30], story: 'You were here 25 days. Your longest entry was December 10, 1,513 words. Month 1 held 9 days. This one held 25. The sky over most of it: scattered clouds.' },
  { depth: 'deep', facts: [23, 22, 4480, 20, 12, 22, 28], story: 'You were here 23 days. The name for how you live: The Strategist. Your longest entry was January 21, 604 words. Month 1 held 9 days. This one held 23.' },
  { depth: 'light', facts: [8, 6, 720, 7, 2, 3, 11], story: 'You were here 8 days. You were away 12 days, and you came back. The name for how you live: The Strategist. Your longest entry was March 2, 211 words.' },
  { depth: 'deep', facts: [21, 20, 3970, 19, 13, 23, 27], story: 'You were here 21 days. Your fullest month so far is Month 7, Depth. The name for how you live: The Strategist. Your longest entry was March 30, 488 words.' },
  { depth: 'deep', facts: [26, 25, 4650, 24, 18, 27, 32], story: 'You were here 26 days. Sunday is your most regular day. Your fullest month so far is Month 11, Foresight. The name for how you live: The Strategist.' },
  { depth: 'deep', facts: [27, 28, 5240, 26, 21, 29, 35], story: 'You were here 27 days. Across the year: 234 days, 38,950 words. Sunday is your most regular day. Your fullest month so far is Month 12, LOT® AI.' },
]

export function getDemoUsershipYear(): UsershipYear {
  const sum = (index: number) =>
    MONTHS.reduce((total, { facts }) => total + facts[index], 0)
  return {
    current: 12,
    unlocked: 12,
    day: 366,
    complete: true,
    daysToNext: null,
    line: MONTHS.map((x) => USERSHIP_DEPTH_MARK[x.depth]).join(''),
    compressed: `12 months: ${sum(0)} days, ${sum(2).toLocaleString('en-US')} words, ${sum(5)} acts of care.`,
    chapters: MONTHS.map(({ depth, story, facts }, i) => {
      const { number, name, badge, affirmation } = USERSHIP_YEAR[i]
      const [activeDays, entries, words, checkIns, morningCheckIns, careActions, answers] = facts
      return {
        number,
        name,
        badge,
        depth,
        story,
        affirmation,
        kept: true,
        facts: { activeDays, entries, words, checkIns, morningCheckIns, careActions, answers },
      }
    }),
  }
}
