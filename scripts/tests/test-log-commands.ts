/**
 * LOT SYSTEMS CORPORATION — Log command system unit checks
 * Run: npx tsx scripts/tests/test-log-commands.ts
 * Pure modules only (no DB, no network). Exits 1 on any failure.
 */
import {
  detectTriggers,
  detectNewTriggers,
  formatSystemHelp,
  getTriggerRules,
  LOG_COMMANDS,
} from '../../src/client/utils/logTriggers'
import {
  parseStoryScope,
  stripStoryCommand,
  cleanJournalText,
  compressLogs,
  formatPacketForPrompt,
  computeArcade,
  levelForXp,
  xpForLevel,
  rankForLevel,
  type CompressibleLog,
} from '../../src/shared/utils/logCompression'

let failed = 0
let passed = 0
function check(name: string, cond: boolean, detail?: unknown) {
  if (cond) { passed++; return }
  failed++
  console.error(`FAIL  ${name}`, detail ?? '')
}

// ── Triggers / registry ──────────────────────────────────────────────────
check('/system detected', detectTriggers('/system').includes('system-help'))
check('/story detected', detectTriggers('today was long /story week').includes('story-mode'))
check('/arcade detected', detectTriggers('/arcade').includes('arcade-status'))
check('/xp detected', detectTriggers('/xp').includes('arcade-status'))
check('/storyline not story', !detectTriggers('/storyline').includes('story-mode'))
check('delta only', detectNewTriggers('/story week more', '/story week').length === 0)

const registered = new Set(LOG_COMMANDS.map(c => c.trigger))
for (const r of getTriggerRules()) {
  if (r.keywords.length) check(`registry covers ${r.trigger}`, registered.has(r.trigger))
}
const help = formatSystemHelp()
for (const c of LOG_COMMANDS) {
  check(`help lists ${c.usage}`, help.includes(c.usage))
  const line = help.split('\n').find(l => l.startsWith(c.usage))
  check(`help line ${c.usage} has 2+ space separator`, !!line && /\S\s{2,}\S/.test(line), line)
}

// ── Scope parsing ────────────────────────────────────────────────────────
check('scope default', parseStoryScope('/story') === 'week')
check('scope day', parseStoryScope('/story day') === 'day')
check('scope today', parseStoryScope('hello /story today') === 'day')
check('scope M', parseStoryScope('/story M') === 'month')
check('scope year', parseStoryScope('/story year please') === 'year')
check('scope junk', parseStoryScope('/story banana') === 'week')
check('strip', stripStoryCommand('rain all day /story month 📖') === 'rain all day', stripStoryCommand('rain all day /story month 📖'))
check('clean drops appended story', cleanJournalText('walked home\n\n📖 You walked...') === 'walked home')
check('clean drops commands', cleanJournalText('tired /story week') === 'tired')

// ── Compression ──────────────────────────────────────────────────────────
const now = new Date('2026-11-28T12:00:00Z')
const at = (daysAgo: number, h = 10) => new Date(now.getTime() - daysAgo * 86400000 - (12 - h) * 3600000)
const logs: CompressibleLog[] = [
  { event: 'note', text: 'Morning tea, quiet reading', createdAt: at(0) },
  { event: 'note', text: 'Long day at work', createdAt: at(1) },
  { event: 'note', text: '', createdAt: at(1) },
  { event: 'note', text: '📖 Prior story text', createdAt: at(1) },
  { event: 'emotional_checkin', text: null, metadata: { emotionalState: 'anxious', note: 'deadline' }, createdAt: at(3) },
  { event: 'emotional_checkin', text: null, metadata: { emotionalState: 'tired' }, createdAt: at(2) },
  { event: 'emotional_checkin', text: null, metadata: { emotionalState: 'calm' }, createdAt: at(1) },
  { event: 'emotional_checkin', text: null, metadata: { emotionalState: 'energized' }, createdAt: at(0) },
  { event: 'memory_answer', text: null, metadata: { question: 'Morning drink?', option: 'Tea' }, createdAt: at(2) },
  { event: 'generated_story', text: 'should be ignored', createdAt: at(0) },
  { event: 'note', text: 'Old entry outside the week', createdAt: at(20), context: { city: 'Paris', temperature: 50 } },
]
const week = compressLogs(logs, 'week', now)
check('week journal count', week.journalEntries === 2, week.journalEntries)
check('week checkins', week.checkins === 4)
check('week selfcare', week.selfCareAnswers === 1)
check('week high peak', week.high?.mood === 'energized', week.high)
check('week low peak', week.low?.mood === 'anxious' && week.low.note === 'deadline', week.low)
check('week trend rising', week.moodTrend === 'rising', week.moodTrend)
check('week ignores generated', !week.quotes.some(q => q.includes('ignored')))
check('week ignores prior story', !week.quotes.some(q => q.includes('Prior story')))
check('week excludes old', !week.quotes.some(q => q.includes('Old entry')))
check('week active days', week.activeDays === 4, week.activeDays)
const day = compressLogs(logs, 'day', now)
check('day narrower', day.journalEntries === 1, day.journalEntries)
const month = compressLogs(logs, 'month', now)
check('month includes old', month.journalEntries === 3 && month.cities[0] === 'Paris')
check('month temp C', month.tempRangeC?.[0] === 10, month.tempRangeC)
check('prompt has peaks', /HIGH PEAK: .*ENERGIZED/.test(formatPacketForPrompt(week)))
const empty = compressLogs([], 'year', now)
check('empty safe', empty.journalEntries === 0 && empty.high === null && empty.meanValence === null)
const yearLogs: CompressibleLog[] = Array.from({ length: 300 }, (_, i) => ({ event: 'note', text: `entry ${i}`, createdAt: at(i) }))
check('year quotes bounded', compressLogs(yearLogs, 'year', now).quotes.length === 12)

// ── Arcade ───────────────────────────────────────────────────────────────
check('xp L1', xpForLevel(1) === 0 && xpForLevel(2) === 100)
check('level round trip', levelForXp(99) === 1 && levelForXp(100) === 2 && levelForXp(300) === 3)
check('rank', rankForLevel(1) === 'INITIATE' && rankForLevel(5) === 'KEEPER' && rankForLevel(99) === 'ORACLE')
const a = computeArcade(logs, now)
check('arcade streak', a.currentStreak === 4 && a.longestStreak === 4, a)
check('arcade ignores generated', a.journalEntries === 3, a.journalEntries)
const spam: CompressibleLog[] = Array.from({ length: 100 }, () => ({ event: 'note', text: 'x', createdAt: at(0) }))
check('arcade daily cap', computeArcade(spam, now).xp === 15 + 5 * 10, computeArcade(spam, now).xp)
const lapsed = computeArcade([{ event: 'note', text: 'x', createdAt: at(5) }], now)
check('streak lapses, xp kept', lapsed.currentStreak === 0 && lapsed.xp > 0)

console.log(`log-commands: ${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
