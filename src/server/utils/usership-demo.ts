/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * The completed Usership year of the demo account, /u/machiavelli.
 *
 * Fiction written for the demo, set around his first year out of office on the
 * farm near San Casciano (1513-14). It shows what twelve chapters look like
 * when finished: months 3, 6 and 9 fold a quarter, month 12 folds the year.
 */

import { getUsershipMonth, type UsershipChapter, type UsershipEvolution } from '#shared/utils/usership'

const MONTHLY_ENTRIES = [41, 58, 63, 71, 88, 96, 84, 102, 131, 118, 109, 127]

const TEXTS = [
  'You left the city and kept its hours. You were up before the sun, dressed for an office that was no longer yours, and you noted who had not written. Of the winter you said only that it was over. Near the end of the month you described the light on the wall of the farmhouse, the first line that was not about Florence.',
  'The mornings took a shape. Two hours in the wood with the cutters, then the spring with a book under your arm, Dante or one of the smaller poets. You checked in most days before seven and used the word "idle" often. By the last week you had stopped using it, though the days themselves had not changed.',
  'Three months of leaving an office and arriving at a farm. The first was all absence, the second was wood and water, and in the third you noticed that you watch the woodcutters exactly as you once watched ambassadors: who speaks first, who waits, who is owed. You began to write that down. The attention had not been taken from you with the post.',
  'You slept badly and said so. On four of those nights you walked to the well and back before trying again, and wrote afterwards that it helped a little. You let a cousin bring food. You wrote to your friend in Rome without asking him for anything, and marked that letter as harder to finish than the others.',
  'Your sentences got shorter. You stopped writing for a reader in the Palazzo and began to write the way you talk at the inn, with prices and insults left in. A page about the miller became a page about credit, then about trust. You crossed out one word more than any other, and it was "humbly".',
  'In these three months you turned from being looked after to looking. You began by admitting the bad nights. You went on in plainer language. In the third month you reread the spring and answered it, line by line, with less anger than you expected. What stayed the same was the hour: nearly everything true was written after dark, at the table by the door.',
  'It rained and you were low, and you recorded both without joining them. Some days the entry was a single word. On the ninth you caught thrushes before dawn and came home pleased, and wrote that the pleasure did not cancel the week. You kept checking in on the days you would once have left blank.',
  'One question kept returning under different names: what holds when fortune turns. It was in the note about the miller, in the letter to Rome, in the page about your father\'s books. You had taken these for separate subjects. On the last evening of the month you wrote them in one column and drew a line down the side.',
  'A quarter that began in rain and ended at a desk. You learned to let a low day be a low day, you found the one question under the others, and then you did something with it. In the evenings you change your muddy clothes for good ones, sit down with the ancients and ask them their reasons. For four hours, you wrote, you feel no boredom and fear nothing.',
  'You wrote without an introduction. The small book went from notes to chapters, and you read parts of it aloud to see where you ran out of breath. You wanted it to be useful more than you wanted it to be liked, and you said that in one line and left it alone. Two friends disagreed with you. You kept both letters.',
  'You sorted the year into two piles. Into one went the drafts of appeals, the lists of who owed you a reply, the speech you would have given. Into the other went the wood, the inn, the well, the evenings. You were surprised by which pile was heavier. You kept a single appeal, for the handwriting.',
  'You came to this year as a man who had lost his office, and for a season you wrote only about the loss. Then came the wood, the spring, the inn. You found that your attention was your own, then your language, then your question. You were often low and wrote it down. Most evenings you changed your clothes, sat with the dead and asked them things. You are still waiting for a letter from the city. You no longer wait at the window.',
]

const chapters: UsershipChapter[] = TEXTS.map((text, i) => {
  const def = getUsershipMonth(i + 1)
  return {
    month: def.month,
    title: def.title,
    seal: def.seal,
    act: def.act,
    span: def.span,
    entries: MONTHLY_ENTRIES.slice(i + 1 - def.span, i + 1).reduce((a, b) => a + b, 0),
    depth: 'written',
    text,
    source: 'demo',
  }
})

export const DEMO_USERSHIP: Pick<UsershipEvolution, 'completed' | 'unlocked' | 'chapters'> = {
  completed: 12,
  unlocked: 12,
  chapters,
}
