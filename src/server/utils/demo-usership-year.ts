/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { UsershipYear, getMonthDepth } from '#shared/constants/usership-year'

/**
 * Demo: a completed Usership year for lot-systems.com/u/machiavelli
 *
 * Written for the demo, loosely after his letter to Francesco Vettori of
 * 10 December 1513: exile on the farm at Sant'Andrea, days in the woods and
 * the inn, evenings in court dress with the ancients. Fiction, shown as demo.
 */

// [journal, check-ins, mornings, self-care, memories, active days, story]
const MONTHS: Array<[number, number, number, number, number, number, string]> = [
  [4, 9, 6, 2, 11, 9, 'You came to the farm at Sant’Andrea and wrote four short entries, most of them about the quiet. The first said only that nobody had knocked. You checked in on six mornings, usually before the woodcutters arrived, and named the feeling restless more than once. By the last week you had stopped asking when you would return to the city and started noting what time the light reached the table.'],
  [9, 18, 14, 8, 22, 17, 'A morning took shape. You rose with the sun, checked in, and walked to the wood you were having cut. Fourteen mornings began this way. You kept a book under your arm, Dante or Petrarch, and read by the spring. On the days you skipped the walk, the evening entry was shorter and sharper. You noticed this yourself, on the nineteenth day, and went out in the rain.'],
  [14, 24, 19, 15, 28, 23, 'You began naming the mood before explaining it, and something repeated: uneasy at noon, calm by the spring, uneasy again at the inn. You wrote that the quarrels over cards could be heard as far as San Casciano. It was a joke, but you wrote it three times. The pattern was not the inn. It was going there without having written first.'],
  [23, 25, 20, 16, 31, 26, 'The entries grew past one line. In the evenings you took off the day’s muddy clothes at the door, dressed as if for court, and sat down with the old books. You asked them questions and wrote down what they answered. For four hours, you noted, you felt no boredom and forgot every trouble. This was the month the Log stopped being a record and became a room.'],
  [21, 27, 24, 26, 30, 27, 'You turned to the body that carried the mind. Twenty-six practices, most before noon: the walk, the water, bread eaten sitting down. You had been treating rest as time stolen from work. An entry in the third week corrects this: the pages written after the walk needed fewer corrections than the pages written instead of it. You kept both the sentence and the habit.'],
  [26, 26, 22, 24, 33, 27, 'Half a year. You read the entry from the first week and answered it. The man who arrived wanted to be sent for. The man reading had stopped listening for the horse. You did not mock him. You wrote that he had been tired and had called it ambition, and that you could now tell the two apart by the hour at which they came.'],
  [24, 26, 21, 22, 29, 26, 'You wrote to Francesco, and this time asked about his days before describing yours. He answered within the week. You began walking the last stretch home with the miller and learned his daughter’s name. Three entries mention laughter, which had not appeared since Arrival. What you practiced alone on the farm had become something you could offer at a table.'],
  [30, 27, 24, 23, 32, 28, 'The evening notes found their direction. You wrote on one page what the small book was for, and crossed out everything that was only there to impress. You put its chapters on the calendar, one each week, with Sundays empty. Twice you wanted to begin a second book. Both times you wrote the idea down, closed the page and went to the wood.'],
  [28, 29, 26, 27, 34, 29, 'Morning, body and page agreed for most of the month. On the days you checked in, walked and wrote, the evening entry used the word clear. On the two days they came apart you noticed before supper, and did not blame fortune for it. You wrote that half of our actions belong to her, and that the other half is a routine.'],
  [27, 28, 25, 28, 31, 28, 'You saw the difficult week before it came. The signs were the ones the year had taught you: short sentences, a skipped walk, the inn before the page. You rested on Thursday instead of the following Tuesday. The week arrived and was only a week. You compared it to a river, and wrote that the banks are built in dry weather.'],
  [34, 28, 25, 25, 33, 29, 'You finished the small book. Then you wrote one entry to the man who had arrived eleven months before, and told him what the farm was for. You did not promise him the city. You told him about the spring, the evening clothes, the four hours. The sentences are plain and none of them ask for anything. It is the calmest page of the year.'],
  [31, 30, 28, 28, 36, 30, 'The year closed as it was lived: a walk, a page, a table with friends. You checked in on twenty-eight mornings and no longer remarked on it. Asked what had changed, you answered that the conditions had not, and you had. You came to wait for a letter and stayed to keep a routine. The clothes by the door are still for the evening. You wear them for yourself.'],
]

export const MACHIAVELLI_YEAR: UsershipYear = {
  currentMonth: 12,
  yearComplete: true,
  daysToNext: null,
  openedMonth: 12,
  chapters: MONTHS.map(([journal, checkIns, mornings, care, memories, activeDays, story], i) => {
    const counts = { journal, checkIns, mornings, care, memories, activeDays }
    return {
      month: i + 1,
      depth: getMonthDepth(counts),
      counts,
      entries: journal + checkIns + care + memories,
      story,
    }
  }),
}
