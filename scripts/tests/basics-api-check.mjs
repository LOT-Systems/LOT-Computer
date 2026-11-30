// LOT-FM-001 — Month 2/3 exit drill against compiled routes (no DB).
// Run after `yarn server:build`: node scripts/tests/basics-api-check.mjs
// Needs placeholder env only; never connects (User.findByPk is stubbed):
//   DB_HOST=x DB_NAME=x DB_USER=x DB_PASSWORD=x DB_PORT=5432 JWT_SECRET=x node scripts/tests/basics-api-check.mjs
import Fastify from 'fastify'

const { basicsApiRoutes, basicsAdminRoutes } = await import('#server/routes/basics-api')
const { models } = await import('#server/models')

const mkUser = (id, tags) => ({
  id, tags, metadata: {},
  isAdmin() { return tags.includes('Admin') },
  set(v) { Object.assign(this, v); return this },
  async save() { return this },
})
const member = mkUser('u1', ['Usership'])
const outsider = mkUser('u2', [])
const qm = mkUser('qm', ['Admin'])
models.User.findByPk = async (id) => ({ u1: member, u2: outsider }[id] ?? null)

let current = member
const app = Fastify()
app.decorateRequest('user', null)
app.addHook('onRequest', async (req) => { req.user = current })
const err = (code) => function (msg) { this.status(code).send({ message: msg || String(code) }) }
app.decorateReply('throw', { getter() { const r = this; return {
  notFound: (m) => err(404).call(r, m), badParams: (m) => err(400).call(r, m),
  accessDenied: (m) => err(403).call(r, m), conflict: (m) => err(409).call(r, m),
} } })
app.register(basicsApiRoutes, { prefix: '/api/basics' })
app.register(basicsAdminRoutes, { prefix: '/admin-api/basics' })

let fail = 0
const step = async (who, method, url, body, expect, check) => {
  current = who
  const res = await app.inject({ method, url, payload: body })
  const j = res.json()
  const ok = res.statusCode === expect && (!check || check(j))
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${method} ${url} → ${res.statusCode}${j.state ? ' ' + j.state : ''}${j.message ? ' ' + j.message : ''}`)
  if (!ok) fail++
  return j
}
const roster = { name: 'Test Member', line1: '1 Main St', city: 'Brooklyn', region: 'ny', postal: '11201', top: 'M', bottom: 'M', sock: 'L', cadenceStart: '2027-01' }

await step(outsider, 'POST', '/api/basics/upgrade', null, 403)
await step(member, 'GET', '/api/basics', null, 200, (j) => j.state === 'USERSHIP' && j.eligible)
await step(member, 'POST', '/api/basics/roster', roster, 409)
await step(member, 'POST', '/api/basics/upgrade', null, 200, (j) => j.state === 'PENDING')
await step(member, 'POST', '/api/basics/upgrade', null, 409)
await step(member, 'POST', '/api/basics/roster', { ...roster, postal: 'X' }, 400)
await step(member, 'POST', '/api/basics/roster', roster, 200, (j) => j.state === 'ON_STRENGTH' && j.nextIssue?.no === 1 && j.nextIssue.month === '2027-01' && j.billing === 'PENDING_PROVISION')
await step(member, 'POST', '/admin-api/basics/u1/issues/1/advance', {}, 403)
for (const s of ['PACKED', 'DISPATCHED', 'DELIVERED'])
  await step(qm, 'POST', '/admin-api/basics/u1/issues/1/advance', { tracking: '9400TEST' }, 200, (j) => j.issues[0].status === s)
await step(member, 'GET', '/api/basics', null, 200, (j) => j.state === 'STEADY_STATE' && j.nextIssue?.no === 2 && j.nextIssue.month === '2027-02')
await step(member, 'POST', '/api/basics/stand-down', null, 200, (j) => j.state === 'USERSHIP' && j.billing === 'NONE' && j.issues[1].status === 'CANCELLED')
await step(member, 'POST', '/api/basics/stand-down', null, 409)
// re-up: rotation continues at issue 2, ships in the new start month
await step(member, 'POST', '/api/basics/upgrade', null, 200)
await step(member, 'POST', '/api/basics/roster', { ...roster, cadenceStart: '2027-05' }, 200, (j) => j.nextIssue?.no === 2 && j.nextIssue.month === '2027-05')
await step(qm, 'POST', '/admin-api/basics/u1/issues/2/advance', {}, 200, (j) => j.issues.find((i) => i.no === 2 && i.status !== 'CANCELLED').status === 'PACKED')
console.log(member.tags.includes('Usership') ? 'PASS  AI PLAN (USERSHIP TAG) RETAINED THROUGHOUT' : 'FAIL  USERSHIP LOST')

await app.close()
console.log(fail ? `RED — ${fail} FAILURE(S)` : 'GREEN — UPGRADE PATH HOLDS')
process.exit(fail ? 1 : 0)
