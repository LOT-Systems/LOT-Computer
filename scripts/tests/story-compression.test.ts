/**
 * Story Compression Engine — self-check. Run: npx tsx scripts/tests/story-compression.test.ts
 */
import assert from 'node:assert/strict'
import {
  parseStoryHorizon, stripStoryCommand, compressLogs, arcadeRank, arcadeXp,
  renderPacketHeader, fallbackStory,
} from '../../src/shared/utils/storyCompression'
import { detectTriggers, renderCommandIndex, LOG_COMMANDS } from '../../src/client/utils/logTriggers'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log(`  ✓ ${name}`) }

t('horizon parse', () => {
  assert.equal(parseStoryHorizon('/story'), 'week')
  assert.equal(parseStoryHorizon('/story day'), 'day')
  assert.equal(parseStoryHorizon('note /story Y'), 'year')
  assert.equal(parseStoryHorizon('/story month please'), 'month')
  assert.equal(parseStoryHorizon('/story banana'), 'week')
  assert.equal(parseStoryHorizon('/storyline'), 'week')
})
t('strip command', () => {
  assert.equal(stripStoryCommand('rainy walk /story day 📖'), 'rainy walk')
  assert.equal(stripStoryCommand('/story'), '')
  assert.equal(stripStoryCommand('a /story dayz'), 'a dayz')
})
t('trigger + registry', () => {
  assert.ok(detectTriggers('/story year').includes('story-mode'))
  assert.ok(detectTriggers('/system').includes('system-help'))
  const idx = renderCommandIndex().join('\n')
  for (const c of LOG_COMMANDS) assert.ok(idx.includes(c.usage), c.usage)
})
const now = new Date('2026-12-17T21:00:00Z')
const h = (hAgo: number) => new Date(now.getTime() - hAgo * 3600e3)
const logs = [
  { event: 'log_entry', text: 'Morning swim, cold water', createdAt: h(2), context: { city: 'Brooklyn', temperature: 275.15, humidity: 60, astroMoonPhase: 'Waxing' } },
  { event: 'emotional_checkin', createdAt: h(3), metadata: { emotionalState: 'anxious' } },
  { event: 'emotional_checkin', createdAt: h(30), metadata: { emotionalState: 'grateful' } },
  { event: 'log_entry', text: 'Long day', createdAt: h(50), context: { city: 'Brooklyn', temperature: 3 } },
  { event: 'log_entry', text: 'Too old for a week', createdAt: h(24 * 9) },
  { event: 'generated_story', text: 'x', createdAt: h(5) },
]
t('compress day', () => {
  const p = compressLogs(logs, 'day', now)
  assert.equal(p.entries, 1); assert.equal(p.checkins, 1); assert.equal(p.stories, 1)
  assert.equal(p.low?.mood, 'anxious'); assert.equal(p.high, null)
  assert.equal(p.avgTempC, 2); assert.deepEqual(p.cities, ['Brooklyn'])
})
t('compress week', () => {
  const p = compressLogs(logs, 'week', now)
  assert.equal(p.entries, 2); assert.equal(p.checkins, 2)
  assert.equal(p.high?.mood, 'grateful'); assert.equal(p.low?.mood, 'anxious')
  assert.equal(p.avgTempC, 2.5); assert.equal(p.activeDays, 3)
  assert.equal(compressLogs(logs, 'month', now).entries, 3)
})
t('arcade rank', () => {
  assert.equal(arcadeRank(0).level, 1)
  assert.equal(arcadeRank(49).level, 1)
  assert.equal(arcadeRank(50).level, 2)
  assert.equal(arcadeRank(4050).level, 10)
  assert.equal(arcadeRank(4050).title, 'NAVIGATOR')
  assert.equal(arcadeRank(50 * 27 ** 2).level, 28)
  assert.equal(arcadeRank(50 * 27 ** 2).title, 'SAGE')
  assert.equal(arcadeXp({ entries: 3, checkins: 2, activeDays: 0, words: 100 }), 42)
})
t('render + fallback', () => {
  const p = compressLogs(logs, 'week', now)
  const hdr = renderPacketHeader(p, arcadeRank(120))
  assert.ok(hdr[0].startsWith('HORIZON         WEEK'))
  assert.ok(hdr.some(l => l.startsWith('ARCADE          LVL 2')))
  assert.match(fallbackStory(p), /This week you left 2 entries/)
  assert.match(fallbackStory(compressLogs([], 'day', now)), /quiet today/)
})
console.log(`STORY-COMPRESSION: ${n}/${n} GREEN`)
