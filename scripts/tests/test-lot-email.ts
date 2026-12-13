/**
 * LOT® Email route harness — Fastify inject against a real Postgres.
 * Run: DB_* env pointing at a migrated database, then
 *   npx tsx ./scripts/tests/test-lot-email.ts
 */
import Fastify from 'fastify'
import { models } from '#server/models'
import apiRoutes from '#server/routes/api'
import { parseEmailCommand } from '#client/utils/lotEmail'

let pass = 0
let fail = 0
const check = (name: string, ok: boolean, info?: unknown) => {
  if (ok) pass++
  else fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(info)}`)
}

async function main() {
  const { User, LotEmail } = models as any
  await LotEmail.destroy({ where: {} })
  await User.destroy({ where: { email: ['v@lot.test', 'h@lot.test', 'k@lot.test', 'g@lot.test'] } })
  const now = new Date()
  const vadik = await User.create({ email: 'v@lot.test', firstName: 'Vadik', lastName: 'Marmeladov', joinedAt: now, tags: [] })
  const hitomi = await User.create({ email: 'h@lot.test', firstName: 'Hitomi', lastName: 'Tanaka', joinedAt: now, tags: [] })
  await User.create({ email: 'k@lot.test', firstName: 'Hitomi', lastName: 'Kato', joinedAt: now, tags: [] })
  await User.create({ email: 'g@lot.test', firstName: 'Hitomi', lastName: 'Ghost', joinedAt: null, tags: [] })

  let current: any = vadik
  const app = Fastify()
  app.decorate('models', models)
  app.decorateRequest('user', null)
  app.addHook('preHandler', async (req: any) => {
    req.user = current
  })
  await app.register(apiRoutes, { prefix: '/api' })
  await app.ready()
  const as = (u: any) => { current = u }

  // Parser
  const p = parseEmailCommand('/email to Hitomi.\nSee you at dinner.') as any
  check('parse "/email to Hitomi." + body', p?.to === 'Hitomi' && /dinner/.test(p?.body || ''), p)

  // Resolve
  let r = await app.inject({ method: 'GET', url: '/api/email/resolve?to=Hitomi.' })
  check('resolve Hitomi → 2 joined members', r.json().matches?.length === 2, r.json())
  r = await app.inject({ method: 'GET', url: '/api/email/resolve?to=Hitomi%20T' })
  check('resolve Hitomi T → Tanaka', r.json().matches?.length === 1 && r.json().matches[0].lastName === 'Tanaka', r.json())

  // Send
  r = await app.inject({ method: 'POST', url: '/api/email', payload: { receiverId: hitomi.id, body: 'See you at dinner.' } })
  check('send → 200', r.statusCode === 200, r.body)
  r = await app.inject({ method: 'POST', url: '/api/email', payload: { receiverId: vadik.id, body: 'me' } })
  check('self-send → 400', r.statusCode === 400, r.body)

  // Sent box (new this session)
  r = await app.inject({ method: 'GET', url: '/api/email?box=sent' })
  const sent = r.json()
  check('sent box lists 1 letter to Hitomi', sent.box === 'sent' && sent.emails?.length === 1 && sent.emails[0].to?.firstName === 'Hitomi', sent)
  check('sent box unread = 0', sent.unread === 0, sent)
  r = await app.inject({ method: 'GET', url: '/api/email' })
  check('sender inbox empty', r.json().emails?.length === 0, r.json())

  // Receiver
  as(hitomi)
  r = await app.inject({ method: 'GET', url: '/api/email' })
  const inbox = r.json()
  check('receiver inbox 1 unread from Vadik', inbox.unread === 1 && inbox.emails[0].from?.firstName === 'Vadik', inbox)
  const id = inbox.emails[0].id

  as(vadik)
  r = await app.inject({ method: 'POST', url: `/api/email/${id}/read` })
  check('non-receiver mark-read updates 0', r.json().updated === 0, r.json())
  as(hitomi)
  r = await app.inject({ method: 'POST', url: `/api/email/${id}/read` })
  check('receiver mark-read updates 1', r.json().updated === 1, r.json())

  as(vadik)
  r = await app.inject({ method: 'GET', url: '/api/email?box=sent' })
  check('sender sees Read mark in sent box', !!r.json().emails[0].readAt, r.json())

  await app.close()
  console.log(`\n${pass}/${pass + fail} PASS`)
  process.exit(fail ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
