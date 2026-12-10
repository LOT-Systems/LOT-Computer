/**
 * LOT® Email — integration test against a real Postgres.
 * Usage: DB_HOST=… DB_PORT=… DB_NAME=… DB_USER=… DB_PASSWORD=x DB_SSL=false \
 *        JWT_SECRET=… node scripts/tests/test-lot-email.mjs   (after `yarn server:build`)
 * Runs the lot_emails migration, then exercises /api/email routes via fastify.inject.
 */
process.on('unhandledRejection', (e) => { console.error(e); process.exit(1) })
import Fastify from 'fastify'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)

const { sequelize } = await import('#server/utils/db')
const { models } = await import('#server/models')
const { registerEmailRoutes } = await import('../../dist/server/server/routes/email-api.js')
const { sync } = await import('../../dist/server/server/sync.js')
const migration = require('../../migrations/20261210120000_add-lot-emails-table.cjs')

await models.User.sync()
await models.Log.sync()
const qi = sequelize.getQueryInterface()
await qi.dropTable('lot_emails').catch(() => {})
await migration.up({ context: qi })

const mk = (firstName, lastName, extra = {}) =>
  models.User.create({ email: `${firstName}.${lastName}@t.local`.toLowerCase(), firstName, lastName, joinedAt: new Date(), tags: [], ...extra })
const vadik = await mk('Vadik', 'M')
const hitomi = await mk('Hitomi', 'Tanaka')
const hitomi2 = await mk('Hitomi', 'Sato')
const ghost = await mk('Kenji', 'Ghost', { joinedAt: null })
const susp = await mk('Riku', 'Bad', { tags: ['Suspended'] })

let current = vadik
const app = Fastify()
app.decorate('models', models)
app.addHook('onRequest', async (req) => { req.user = current })
app.register(async (f) => registerEmailRoutes(f), { prefix: '/api' })
await app.ready()

const events = []
sync.listen('*', (d, e) => events.push([e, d]))

const post = (url, payload) => app.inject({ method: 'POST', url, payload })
const get = (url) => app.inject({ method: 'GET', url })

// Ambiguous first name → 409 with both candidates
let r = await post('/api/email', { to: 'Hitomi', body: 'Hello' })
assert.equal(r.statusCode, 409); assert.equal(r.json().candidates.length, 2)

// Last-name narrowing resolves
r = await post('/api/email', { to: 'hitomi t', subject: 'Tea', body: 'Sunday at 4?', channel: 'log' })
assert.equal(r.statusCode, 200, r.body); assert.equal(r.json().to.id, hitomi.id)
const firstId = r.json().id

// toUserId (cohort) path
r = await post('/api/email', { toUserId: hitomi2.id, body: 'Cohort hello', channel: 'cohort' })
assert.equal(r.statusCode, 200); assert.equal(r.json().channel, 'cohort')

// Not joined / suspended / self / empty
assert.equal((await post('/api/email', { to: 'Kenji', body: 'x' })).statusCode, 404)
assert.equal((await post('/api/email', { to: 'Riku', body: 'x' })).statusCode, 404)
assert.equal((await post('/api/email', { toUserId: vadik.id, body: 'x' })).statusCode, 404)
assert.equal((await post('/api/email', { to: 'Hitomi T', body: '   ' })).statusCode, 400)

// Resolve endpoint
r = await get('/api/email/resolve?to=Hitomi')
assert.equal(r.json().candidates.length, 2)

// SSE events emitted with sender/receiver for per-user filtering
const sent = events.filter(([e]) => e === 'lot_email')
assert.equal(sent.length, 2); assert.equal(sent[0][1].receiverId, hitomi.id)

// Sender view
r = await get('/api/email')
assert.equal(r.json().sent.length, 2); assert.equal(r.json().inbox.length, 0)

// Receiver view + read receipt; others cannot mark read
current = hitomi
r = await get('/api/email')
assert.equal(r.json().inbox.length, 1); assert.equal(r.json().unread, 1)
assert.equal(r.json().inbox[0].from.firstName, 'Vadik')
current = hitomi2
assert.equal((await post(`/api/email/${firstId}/read`)).statusCode, 404)
current = hitomi
assert.equal((await post(`/api/email/${firstId}/read`)).statusCode, 200)
assert.equal((await get('/api/email')).json().unread, 0)

// Rate limit (30/h)
current = vadik
for (let i = 0; i < 28; i++) await post('/api/email', { toUserId: hitomi.id, body: `n${i}` })
assert.equal((await post('/api/email', { toUserId: hitomi.id, body: 'over' })).statusCode, 429)

console.log('LOT EMAIL INTEGRATION: ALL CHECKS PASSED')
await app.close(); await sequelize.close(); process.exit(0)
