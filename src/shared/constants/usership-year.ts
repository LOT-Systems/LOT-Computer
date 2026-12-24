/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import type { UsershipDepth } from '#shared/types'

/**
 * The Usership Year — twelve months from a blank page to LOT® AI.
 *
 * Each month teaches the Memory story to read one more thing (`lens`).
 * Months open with time and are never locked for low activity: the log
 * decides how much a chapter weighs, not whether it is delivered.
 */

export const USERSHIP_MONTHS = 12

export type UsershipLens =
  | 'presence'
  | 'rhythm'
  | 'word'
  | 'care'
  | 'weather'
  | 'mirror'
  | 'depth'
  | 'name'
  | 'return'
  | 'season'
  | 'foresight'
  | 'year'

export type UsershipMonth = {
  number: number
  name: string
  season: 'Arrival' | 'Pattern' | 'Voice' | 'System'
  badge: string
  lens: UsershipLens
  opening: string // Shown while the month is open
  affirmation: string // Shown once the month closes
}

export const USERSHIP_YEAR: UsershipMonth[] = [
  { number: 1, name: 'Blank Page', season: 'Arrival', badge: '∘', lens: 'presence', opening: 'The page is empty. Whatever you write here, the system keeps.', affirmation: 'You arrived. That was the whole task.' },
  { number: 2, name: 'Rhythm', season: 'Arrival', badge: '∘∘', lens: 'rhythm', opening: 'The system is learning when you come.', affirmation: 'You have an hour of your own now.' },
  { number: 3, name: 'Vocabulary', season: 'Arrival', badge: '∘∘∘', lens: 'word', opening: 'The system is learning the words you return to.', affirmation: 'Your words are doing the work. Keep choosing them.' },
  { number: 4, name: 'Care', season: 'Pattern', badge: '≈', lens: 'care', opening: 'The system is learning what helps.', affirmation: 'Small care, repeated, counts as large care.' },
  { number: 5, name: 'Weather', season: 'Pattern', badge: '≈≈', lens: 'weather', opening: 'The system is reading the sky over your entries.', affirmation: 'You kept going under more than one kind of sky.' },
  { number: 6, name: 'Mirror', season: 'Pattern', badge: '≈≈≈', lens: 'mirror', opening: 'Half the year is about to look back at you.', affirmation: 'You can see where you started from here.' },
  { number: 7, name: 'Depth', season: 'Voice', badge: '≋', lens: 'depth', opening: 'The system is following the longer entries.', affirmation: 'You stayed with a thought long enough to finish it.' },
  { number: 8, name: 'Name', season: 'Voice', badge: '≋≋', lens: 'name', opening: 'The system is finding a name for how you live.', affirmation: 'A name is a description. You remain the author.' },
  { number: 9, name: 'Return', season: 'Voice', badge: '≋≋≋', lens: 'return', opening: 'The system is learning how you come back.', affirmation: 'Coming back is the practice.' },
  { number: 10, name: 'Seasons', season: 'System', badge: '●', lens: 'season', opening: 'The chapters are being read side by side.', affirmation: 'Your year has a shape, and you made it.' },
  { number: 11, name: 'Foresight', season: 'System', badge: '●●', lens: 'foresight', opening: 'The system knows your week well enough to prepare for it.', affirmation: 'You know your own week. Trust it.' },
  { number: 12, name: 'LOT® AI', season: 'System', badge: '●●●', lens: 'year', opening: 'The last page of the first year.', affirmation: 'This system is made of you.' },
]

// One character per month. Read left to right, twelve of them are the year.
export const USERSHIP_DEPTH_MARK: Record<UsershipDepth, string> = {
  quiet: '·',
  light: '∘',
  steady: '○',
  deep: '●',
}

export const USERSHIP_FUTURE_MARK = '–'
