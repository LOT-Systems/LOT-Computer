/**
 * Log API test: ownership of notes, filtered reads, export, usage counts, note
 * cleanup, combined stats, and direct messages.
 *
 *   APP_HOST=http://localhost:4400 TOKEN_A=<sessions.token> TOKEN_B=<sessions.token> \
 *     [TOKEN_ADMIN=<sessions.token>] node scripts/tests/log-api.cjs
 *
 * A and B are two non-admin accounts. The admin must be listed in ADMIN_EMAILS.
 * Exits 1 on any failed check.
 * Run against a local database only: it creates and deletes notes.
 */
const HOST = process.env.APP_HOST || 'http://localhost:4400'

const call = async (token, method, path, body) => {
  const res = await fetch(HOST + path, {
    method,
    headers: { cookie: `auth_token=${token}`, ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch {}
  return { status: res.status, text, json }
}

;(async () => {
  const { TOKEN_A: A, TOKEN_B: B, TOKEN_ADMIN: ADMIN } = process.env
  let failed = 0
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`) }

  const note = (await call(A, 'POST', '/api/logs', { text: '=private note of A' })).json
  check('A creates a note with context', !!note?.id && Object.keys(note.context || {}).length > 0, `usersOnline=${note?.context?.usersOnline}`)
  const readBack = async () => (await call(A, 'GET', '/api/logs')).json.find((l) => l.id === note.id)

  let r = await call(B, 'PUT', `/api/logs/${note.id}`, { text: 'changed by B' })
  check('B cannot edit the note of A', r.status === 404 && (await readBack())?.text === '=private note of A', `status=${r.status}`)
  r = await call(B, 'PUT', `/api/logs/${note.id}`, { text: '' })
  check('B cannot delete the note of A', r.status === 404 && !!(await readBack()), `status=${r.status}`)
  r = await call(A, 'PUT', `/api/logs/${note.id}`, { text: '=edited by A' })
  check('A can edit own note', r.status === 200 && (await readBack())?.text === '=edited by A')

  r = await call(A, 'GET', '/api/logs?events=answer&limit=3')
  check('filtered read returns only that event', r.json?.length > 0 && r.json.length <= 3 && r.json.every((l) => l.event === 'answer'), `rows=${r.json?.length}`)
  r = await call(A, 'GET', '/api/export/all-logs')
  check('export is CSV with formulas neutralised', r.status === 200 && r.text.includes(`"'=edited by A"`), `status=${r.status}`)
  r = await call(A, 'GET', '/admin-api/widget-usage')
  check('usage counts refused to non-admin', r.status === 401 || r.status === 403, `status=${r.status}`)
  if (ADMIN) {
    r = await call(ADMIN, 'GET', '/admin-api/widget-usage?days=30')
    check('usage counts served to admin', r.status === 200 && r.json?.events?.length > 0, `events=${r.json?.events?.length}`)
  }
  r = await call(A, 'PUT', `/api/logs/${note.id}`, { text: '' })
  check('A can delete own note', r.json?.deleted === true && !(await readBack()))

  // Cleanup removes empty notes only, never notes that mention its old keywords
  const words = (await call(A, 'POST', '/api/logs', { text: 'I type here: this log record will be deleted, or not' })).json
  await call(A, 'POST', '/api/logs/delete-empty')
  await call(A, 'GET', '/api/logs/cleanup-now')
  check('cleanup keeps a real note', (await call(A, 'GET', '/api/logs')).json.some((l) => l.id === words.id))
  await call(A, 'PUT', `/api/logs/${words.id}`, { text: '' })

  const sections = ['collective', 'growth', 'patterns', 'wellness', 'badges', 'memory-engine', 'ai-usage']
  const all = (await call(A, 'GET', '/api/stats/all')).json
  const differ = []
  for (const name of sections) {
    const one = (await call(A, 'GET', `/api/stats/${name}`)).json
    const shape = (o) => JSON.stringify(Object.keys(o || {}).sort())
    if (!all?.[name] || shape(one) !== shape(all[name])) differ.push(name)
  }
  check('combined stats match the single endpoints', !differ.length, differ.join(','))

  const me = (await call(B, 'GET', '/api/me')).json
  r = await call(A, 'GET', `/api/direct-messages/${me?.id}`)
  check('direct messages load', r.status === 200, `status=${r.status}`)
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
