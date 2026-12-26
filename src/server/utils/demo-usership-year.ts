/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * The demo account's year (/u/machiavelli).
 *
 * Follows 1513, the year Machiavelli lost his office and kept a routine on a
 * small farm: birds at dawn, a poet by the spring, cards at the inn, and each
 * evening a change of clothes before four hours with the ancients. The routine
 * is from his letter to Vettori of 10 December 1513; the app usage is invented.
 */

import {
  UsershipChapter,
  getBadgeDepth,
  getChapterScope,
  getScopeSpan,
} from '#shared/constants/usership-year'

// journal, answers, check-ins, mornings, self-care, active days, words, story
type Row = [number, number, number, number, number, number, number, string]

const ROWS: Row[] = [
  [3, 6, 7, 4, 2, 9, 410,
    'You arrived without your office and without much to say. Three short entries, all of them about the house being quiet. You answered when asked, mostly in the morning. By the last week you had stopped writing about Florence and started writing about the weather.'],
  [7, 9, 12, 8, 5, 14, 1120,
    'You began getting up with the sun. The thrushes appear in seven entries, and so does the walk to the wood. You set one intention and kept it: out of the house before the letters. The check-ins moved from restless to calm, though never two days in a row.'],
  [12, 11, 17, 12, 8, 19, 2340,
    'You came in with a loss and leave the season with a morning. In the first month you wrote about what was taken; by the third you were writing about what you saw on the way to the spring. The hour after waking is yours now, and everything steady in these pages grew from it.'],
  [10, 9, 16, 11, 9, 18, 1980,
    'You ate what the farm gave and wrote it down. Bread, greens, a little wine at noon. The entries are longer on the days you walked. You noticed it yourself on the twentieth, in one line, and did not explain it.'],
  [14, 12, 19, 13, 9, 21, 2870,
    'A pattern showed. The heavy evenings came after days with no conversation, and the inn mended most of them. You wrote about the cards, the shouting over a penny, the walk home. You called it foolish and went back the next day.'],
  [16, 13, 21, 14, 11, 23, 3610,
    'You entered spring noticing your body and left it knowing your direction. Food, then walking, then company: each settled the next. In the last month one sentence kept returning in different words, that you still had something to say about how states are kept. You set it down as a goal.'],
  [19, 12, 22, 15, 10, 24, 4890,
    'The evening ritual took its shape. You leave the muddy clothes at the door, dress as if for court, and sit down with the old books. You wrote that for four hours you feel no boredom and forget every trouble. It is the calmest line of the year so far.'],
  [15, 14, 20, 12, 12, 22, 3720,
    'You let other people in. The letters went out again, and the answers came. You wrote less about yourself this month and more about your friends, and the check-ins were lighter for it. Hopeful appears nine times. It had appeared twice before.'],
  [21, 13, 23, 16, 11, 25, 5640,
    'This season you made a room and then opened its door. The evening clothes came first, then the letters, then the work itself. Notes from your reading turned into pages. You began to play again too: a song in the margin, a joke at your own expense. The practice carries you now more than you carry it.'],
  [20, 11, 22, 15, 10, 24, 5210,
    'You could read yourself this month without being asked. You knew which days would be short and planned the writing around them. When a restless week came you named it on the second day, walked further, and slept. The pages continued through it.'],
  [23, 12, 24, 17, 12, 26, 6480,
    'You took the whole thing apart to see how it works. Morning gives the thought, noon tests it on other people, evening writes it down. You cut a chapter that was only bitterness. What remained was shorter, and you trusted it.'],
  [24, 14, 25, 18, 13, 27, 6900,
    'You arrived with nothing to do and a grievance. You learned the farm first: birds, bread, a poet by the spring. Then the inn, where losing at cards kept you kind. Then the evening clothes, and four hours a night in better company. Out of that came a small book, written by someone who had stopped waiting to be called back. You are still an observer of people. This year you were one of them. The office never returned. The mornings did.'],
]

const STATS = ROWS.map(
  ([journal, answers, checkIns, mornings, selfCare, activeDays, words]) => ({
    journal, answers, checkIns, mornings, selfCare, activeDays, words,
    entries: journal + answers + checkIns + selfCare,
  })
)

export const DEMO_CHAPTERS: UsershipChapter[] = STATS.map((stats, i) => {
  const scope = getChapterScope(i + 1)
  const covered = STATS.slice(i + 1 - getScopeSpan(scope), i + 1)
  return {
    index: i + 1,
    year: 1,
    month: i + 1,
    scope,
    heavy: false,
    story: ROWS[i][7],
    isWritten: true,
    source: {
      entries: covered.reduce((n, s) => n + s.entries, 0),
      words: covered.reduce((n, s) => n + s.words, 0),
    },
    stats,
    depth: getBadgeDepth(stats),
  }
})
