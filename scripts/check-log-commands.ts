/**
 * LOT SYSTEMS CORPORATION
 * Made in the USA | brand.lot-systems.com
 *
 * Verification harness for the LOT® AI Log command system.
 * Run: npx tsx scripts/check-log-commands.ts   (exit 0 = green)
 *
 * Checks:
 *  1. Every /system help entry maps to a detectable trigger.
 *  2. Scope parsing for /story and /peaks.
 *  3. Log Compression Engine: peaks, shifts, streak, digest prompt.
 *  4. Arcade rank: XP caps, level curve, streak bonus.
 *  5. Command stripping never leaks slash commands to the AI vendor.
 */
import { detectTriggers, SYSTEM_COMMANDS, parsePeaksScope } from '../src/client/utils/logTriggers'
import {
  compressLogs,
  computeArcadeRank,
  digestToPrompt,
  parseStoryScope,
  stripCommands,
  xpForLevel,
  type CompressibleLog,
} from '../src/shared/utils/log-compression'

let failed = 0
const check = (name: string, cond: boolean, info?: unknown) => {
  if (cond) console.log(`  PASS  ${name}`)
  else {
    failed++
    console.log(`  FAIL  ${name}`, info ?? '')
  }
}

console.log('[1] /system registry ↔ trigger rules')
for (const [cmd] of SYSTEM_COMMANDS) {
  const bare = cmd.split(' ')[0]
  check(`${bare} detected`, detectTriggers(bare).length > 0)
}
check('/story fires story-mode', detectTriggers('today was long /story').includes('story-mode'))
check('/system fires system-help', detectTriggers('/system').includes('system-help'))
check('/storyline does NOT fire', !detectTriggers('/storyline').includes('story-mode'))
check('/peaks fires peaks-report', detectTriggers('/peaks month').includes('peaks-report'))
check('/rank fires arcade-rank', detectTriggers('/rank').includes('arcade-rank'))

console.log('[2] scope parsing')
check('/story → week', parseStoryScope('/story') === 'week')
check('/story day', parseStoryScope('note /story day') === 'day')
check('/story m', parseStoryScope('/story m') === 'month')
check('/story year', parseStoryScope('/story year') === 'year')
check('/story nonsense → week', parseStoryScope('/story banana') === 'week')
check('/peaks year', parsePeaksScope('/peaks year') === 'year')
check('/peaks → week', parsePeaksScope('/peaks') === 'week')

console.log('[3] compression engine')
const DAY = 86400000
const now = Date.UTC(2026, 11, 14, 21, 0, 0)
const logs: CompressibleLog[] = []
// 30 days: steady 1 entry/day, calm; day -3 a spike of 8 entries; last 9 days mood drops.
for (let i = 0; i < 30; i++) {
  const t = now - i * DAY
  logs.push({ event: 'note', text: `entry ${i} walked, tea, wrote`, createdAt: new Date(t), context: { city: 'Brooklyn', weatherDescription: 'clear sky', astroMoonPhase: 'Waxing' } })
  logs.push({ event: 'emotional_checkin', metadata: { emotionalState: i < 9 ? 'exhausted' : 'calm' }, createdAt: new Date(t - 3600000) })
}
for (let k = 0; k < 8; k++) logs.push({ event: 'note', text: `burst ${k}`, createdAt: new Date(now - 20 * DAY + k * 60000) })
logs.push({ event: 'note', text: '/story month', createdAt: new Date(now) })
const d = compressLogs(logs, 'month', now)
check('window = 30 days', d.windowDays === 30, d.windowDays)
check('journal entries counted (commands excluded)', d.journalEntries === 38, d.journalEntries)
check('volume spike detected', d.peaks.some((p) => p.signal === 'volume' && p.kind === 'high'), d.peaks)
check('mood drop shift detected', d.shifts.some((s) => s.signal === 'mood' && s.direction === 'down'), d.shifts)
check('streak ≥ 30', d.streakDays >= 30, d.streakDays)
check('city captured', d.cities[0] === 'Brooklyn')
const prompt = digestToPrompt(d)
check('prompt has PEAKS', prompt.includes('PEAKS:'))
check('prompt has PATTERN SHIFTS', prompt.includes('PATTERN SHIFTS:'))
check('prompt never contains /story', !prompt.includes('/story'))
const empty = compressLogs([], 'day', now)
check('empty digest safe', empty.journalEntries === 0 && empty.peaks.length === 0 && empty.streakDays === 0)

console.log('[4] arcade rank')
check('xp curve L1=0', xpForLevel(1) === 0)
check('xp curve L2=100', xpForLevel(2) === 100)
const spam: CompressibleLog[] = Array.from({ length: 100 }, (_, i) => ({ event: 'note', text: `spam ${i}`, createdAt: new Date(now - i * 1000) }))
const r1 = computeArcadeRank(spam, now)
check('daily XP cap (100 entries/1 day → 50 + streak 5)', r1.xp === 55, r1.xp)
const r2 = computeArcadeRank(logs, now)
check('consistent month outranks spam', r2.level > r1.level, { r1: r1.level, r2: r2.level })
check('progress in [0,1]', r2.progress >= 0 && r2.progress <= 1)

console.log('[5] command stripping')
check('strip /story month', stripCommands('hard day /story month') === 'hard day')
check('strip emojis', stripCommands('📖 quiet 🕯️') === 'quiet')

console.log(failed === 0 ? '\nGREEN — all checks passed' : `\nRED — ${failed} check(s) failed`)
process.exit(failed === 0 ? 0 : 1)
