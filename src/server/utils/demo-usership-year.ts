/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { USERSHIP_MONTHS, type UsershipYear } from '#shared/utils/usershipYear'

// First Usership year of the public demo account (/u/machiavelli).
// Hand-written fiction. It shows the voice that AI-compressed chapters should
// reach; live chapters are composed from counts by buildUsershipYear().

const CHAPTERS: { mark: string; chapter: string }[] = [
  { mark: '░', chapter: 'You wrote little and watched a great deal. Four pages, most of them about the weather over the Arno. Asked what you drink in the morning, you said water, then corrected it to wine and water.' },
  { mark: '▒', chapter: 'You began to come back at the same hour, before the bells. The check-in was one word most days, and the word was restless. You kept giving it.' },
  { mark: '▒', chapter: 'First full pages. You described the square below your window as if it were a council: who stands near whom, who leaves early. You noted that you slept better on days you had walked.' },
  { mark: '▓', chapter: 'A pattern you did not expect: the good days follow the quiet evenings, not the victories. You wrote this down twice, a week apart, in nearly the same words.' },
  { mark: '▓', chapter: 'You found your ritual. Before reading in the evening you change out of the day’s clothes. Four hours pass and you forget every trouble. Calm replaced restless as the word you gave most.' },
  { mark: '█', chapter: 'Half a year. The window that was dark when you began is light at the same hour. You set one intention for what follows: to write what is, not what should be.' },
  { mark: '▓', chapter: 'Your sentences became shorter. You stopped explaining yourself to the page. One entry was a single line and it was the best of the month.' },
  { mark: '▒', chapter: 'A slower month. You reread the first chapter and laughed at the wine and water. You answered fewer questions and took more walks.' },
  { mark: '▓', chapter: 'You named what steadies you: the walk, the change of clothes, the page. Three things. When a hard week came you kept two of them, and that was enough.' },
  { mark: '█', chapter: 'The routine now holds without effort. You removed the noon entry because it had become a duty. Nothing was lost by it.' },
  { mark: '█', chapter: 'An ordinary month, fully lived. Rain on nine days. You were content on most of them and did not think it needed explaining.' },
  { mark: '█', chapter: 'You wrote a letter to the person who began in the first month. You told him to keep the walk, to distrust the restless word less, and to begin sooner.' },
]

export const DEMO_USERSHIP_YEAR: UsershipYear = {
  unlocked: 12,
  isComplete: true,
  months: USERSHIP_MONTHS.map((month, i) => ({
    ...month,
    ...CHAPTERS[i],
    state: 'complete',
    counts: null,
  })),
  yearStory:
    'You arrived restless and left the word behind by summer. In between you found three things that hold: a walk before the bells, a change of clothes at evening, a page before sleep. You learned that your good days follow quiet evenings. You came to watch others, and by the twelfth month you had described yourself. The portrait is complete, and still evolving.',
}
