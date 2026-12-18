/**
 * Astrology widget regression checks — run: npm run test:astrology
 * Reference values from printed Japanese calendars (旧暦/六曜) and NASA phase tables.
 */
import {
  getLunarDate,
  getRokuyoForCivilDate,
  getMoonPhase,
  getAstrologyReading,
  summarizeAstroRhythm,
} from '../../src/shared/utils/astrology.ts'

let failed = 0
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  →  ${JSON.stringify(actual)}${ok ? '' : `  (expected ${JSON.stringify(expected)})`}`)
}

// Lunar new year (1/1) is always Sensho
check('2023-01-22 lunar new year', getLunarDate(2023, 1, 22), { month: 1, day: 1, isLeapMonth: false })
check('2025-01-29 lunar new year', getLunarDate(2025, 1, 29), { month: 1, day: 1, isLeapMonth: false })
check('2026-02-17 lunar new year', getLunarDate(2026, 2, 17), { month: 1, day: 1, isLeapMonth: false })
check('2026-02-17 rokuyo', getRokuyoForCivilDate(2026, 2, 17), 'Sensho')
// Leap months
check('2023-03-22 閏2月 start', getLunarDate(2023, 3, 22), { month: 2, day: 1, isLeapMonth: true })
check('2025-07-25 閏6月 start', getLunarDate(2025, 7, 25), { month: 6, day: 1, isLeapMonth: true })
check('2025-08-23 7月 start', getLunarDate(2025, 8, 23), { month: 7, day: 1, isLeapMonth: false })
// Mid-month
check('2024-01-01 rokuyo (11/20)', getRokuyoForCivilDate(2024, 1, 1), 'Shakku')
// Moon phases (2024-04-08 total eclipse new moon, 2024-04-23 full moon)
check('2024-04-08 new moon', getMoonPhase(new Date('2024-04-08T18:21:00Z')).phase, 'New Moon')
check('2024-04-23 full moon', getMoonPhase(new Date('2024-04-23T23:49:00Z')), { phase: 'Full Moon', illumination: 100 })
// Time-zone awareness: same instant, different civil dates
const instant = new Date('2026-12-18T01:00:00Z')
check('Tokyo date → 11/10', getAstrologyReading(instant, 'Asia/Tokyo').lunarDay, 10)
check('LA date → 11/9', getAstrologyReading(instant, 'America/Los_Angeles').lunarDay, 9)
check('Tokyo hour (10:00 JST)', getAstrologyReading(instant, 'Asia/Tokyo').hourlyZodiac, 'Snake')
check('bad zone falls back', typeof getAstrologyReading(instant, 'Not/AZone').rokuyo, 'string')
// Logs rhythm
const logs = Array.from({ length: 6 }, (_, i) => ({
  createdAt: new Date(Date.UTC(2026, 11, 1 + i, 3, 30)), // 12:30 JST → Horse
  context: { timeZone: 'Asia/Tokyo' },
}))
check('rhythm peak hour', summarizeAstroRhythm(logs)?.peakHour, 'Horse')
check('rhythm below sample → null', summarizeAstroRhythm(logs.slice(0, 3)), null)

console.log(failed ? `\n${failed} FAILED` : '\nALL PASS')
process.exit(failed ? 1 : 0)
