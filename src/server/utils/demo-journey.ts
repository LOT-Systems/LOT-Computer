/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { JOURNEY, JourneyChapter, JourneyStats, getJourneyFill } from '#shared/utils/journey'

/**
 * The finished year on the demo account, lot-systems.com/u/machiavelli.
 * Fiction, shown on a profile already labelled as a demo.
 */

// [entries, answers, check-ins, self-care, active days, words, opening mood, closing mood, story]
type Row = [number, number, number, number, number, number, string, string, string]

const YEAR: Row[] = [
  [4, 31, 6, 2, 11, 412, 'restless', 'uncertain',
    'You arrived with one question about mornings and answered it in three words. Wine, bread, the window. By the last week you were writing before the bells, a line at a time. You do not trust this yet, and you keep coming back.'],
  [9, 44, 14, 6, 17, 1108, 'uncertain', 'calm',
    'The window became a habit. You wrote at the same hour on most days and noticed that rain makes the square honest. You began to walk before you decided anything. The morning belongs to you now.'],
  [14, 52, 19, 9, 20, 2240, 'calm', 'hopeful',
    'Three months, one line: you watch before you speak. It was in the wine, in the rain on the square, and in every page about the council. What looked like caution was attention. You have started to call it your method.'],
  [16, 55, 23, 18, 22, 2905, 'tired', 'content',
    'The month opened tired. You let the letters wait, slept past the first bell twice, and wrote that nothing collapsed. The walk along the river became the fixed point of the day. Rest is no longer something you explain.'],
  [21, 58, 24, 20, 23, 4310, 'content', 'uncertain',
    'You were asked why you serve, and for once you did not answer quickly. Four entries circled the same page about ambition. The last one was a single sentence, and it was plain. You are less afraid of your own reasons.'],
  [24, 61, 26, 22, 25, 5120, 'uncertain', 'peaceful',
    'Half a year, and the season reads as one movement: you stopped performing for the page. The rest came first, then the honest answer, then the quiet that followed it. You read your own March and recognised the man. He is easier to live with.'],
  [31, 57, 25, 21, 24, 7015, 'peaceful', 'energized',
    'Your entries grew long this month. You argued with the ancients at night, dressed for the occasion, and wrote down what they said back. The borrowed phrases fell away by the third week. The voice in the Log is yours.'],
  [19, 49, 27, 25, 22, 3480, 'exhausted', 'hopeful',
    'It was a hard month and you wrote less. You kept the river walk and the evening check-in, and little else. That turned out to be enough to hold the days together. The weather passed through, and the house is standing.'],
  [28, 60, 27, 24, 26, 6230, 'hopeful', 'fulfilled',
    'A season of voice, weather and direction, joined by one thing: you write to find out what is true. You returned to the same small book on nineteen evenings. Nobody asked for it. It is the work.'],
  [33, 54, 28, 25, 27, 7440, 'fulfilled', 'calm',
    'The questions changed this month, because you began to ask them. You wanted to know what your good days shared, and the record answered: an early page, a walk, one conversation without strategy. You have kept all three since. The talk goes both ways.'],
  [35, 53, 28, 26, 27, 7890, 'calm', 'content',
    'You saw the tired week coming and cleared it in advance. Last spring the same week took you by surprise. You wrote fewer plans and kept more of them. You know what winter asks of you.'],
  [38, 62, 30, 28, 29, 8650, 'content', 'grateful',
    'You arrived restless, with three words about bread and a window. You learned to rest without explaining it, to answer slowly, and to write in your own voice at night. One hard month came and the walk by the river held. The small book is finished. You still open the window first.'],
]

export const DEMO_CHAPTERS: JourneyChapter[] = YEAR.map((row, index) => {
  const [entries, answers, checkIns, selfCare, activeDays, words, firstMood, lastMood, story] = row
  const stats: JourneyStats = {
    entries, answers, checkIns, selfCare, activeDays, words, firstMood, lastMood,
  }
  const { month, title } = JOURNEY[index]
  return { month, title, story, fill: getJourneyFill(stats), stats, isCompressed: true }
})
