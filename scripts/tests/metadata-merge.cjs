/**
 * User metadata test: overlapping saves must not erase each other, and every
 * earned badge must be stored.
 *
 *   APP_HOST=http://localhost:4400 TOKEN=<sessions.token> \
 *     node scripts/tests/metadata-merge.cjs
 *
 * Exits 1 on any failed check. Makes about 65 requests (limit: 100 per minute).
 * Run against a local database only: it changes the account's theme, privacy,
 * sound and badges.
 */
const HOST = process.env.APP_HOST || 'http://localhost:4400'
const headers = { cookie: `auth_token=${process.env.TOKEN}`, 'content-type': 'application/json' }
const post = (path, body) => fetch(HOST + path, { method: 'POST', headers, body: JSON.stringify(body) })
const get = async (path) => {
  const res = await fetch(HOST + path, { headers })
  if (!res.ok) throw new Error(`GET ${path}: ${res.status}${res.status === 429 ? ' (rate limited, wait a minute)' : ''}`)
  return res.json()
}

;(async () => {
  let failed = 0
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`) }

  const rounds = 12
  let lost = 0
  for (let i = 0; i < rounds; i++) {
    const hidden = i % 2 === 0
    const replies = await Promise.all([
      post('/api/update-privacy', { privacy: { isPublicProfile: !hidden, showWeather: true, showLocalTime: true, showCity: true, showSound: true, showMemoryStory: true, customUrl: null } }),
      post('/api/theme-change', { theme: i % 2 ? 'light' : 'dark', customThemeEnabled: false }),
      post('/api/update-current-sound', { soundDescription: `sound ${i}` }),
      post('/api/sync-badges', { earnedBadges: [`test_badge_${i}`], badgeTheme: 'water', newBadges: [] }),
    ])
    if (replies.some((r) => !r.ok)) throw new Error('request failed: ' + replies.map((r) => r.status))
    const { metadata: m } = await get('/api/me')
    if (m.privacy?.isPublicProfile !== !hidden) lost++
    if (m.theme?.theme !== (i % 2 ? 'light' : 'dark')) lost++
    if (m.currentSound !== `sound ${i}`) lost++
    if (!m.badges?.earnedBadges?.includes(`test_badge_${i}`)) lost++
  }
  check('overlapping saves all kept', lost === 0, `lost ${lost} of ${rounds * 4}`)

  const milestone = `milestone_${100 + Math.floor(Math.random() * 899)}`
  const award = { earnedBadges: ['odyssey_log', milestone, 'not a badge!'], badgeTheme: 'water', newBadges: ['odyssey_log', milestone] }
  await post('/api/sync-badges', award)
  await post('/api/sync-badges', award)
  const { metadata } = await get('/api/me')
  const stored = metadata.badges?.earnedBadges ?? []
  check('non-milestone badge is stored', stored.includes('odyssey_log'))
  check('malformed badge id is refused', !stored.includes('not a badge!'))
  const unlocks = (await get('/api/logs?events=badge_unlock&limit=50')).filter((l) => l.metadata?.badge === milestone)
  check('a milestone is logged exactly once', unlocks.length === 1, `rows=${unlocks.length}`)
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
