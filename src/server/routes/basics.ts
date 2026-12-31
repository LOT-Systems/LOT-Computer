/**
 * LOT SYSTEMS CORPORATION
 * LOT-FM-001 / BASIC RATION MODULE — API (registered under /api, auth required)
 *
 *   GET  /basics                    own record + NEXT ISSUE card
 *   POST /basics/upgrade|roster|stand-down
 *   POST /basics/roster/amend      change shipping or sizing while ON STRENGTH
 *   GET  /basics/admin/queue        admin: operators ON STRENGTH, due flag, card
 *   POST /basics/admin/dispatch     admin: { userId, issue, tracking, payment, rosterRev? } -> advance NEXT ISSUE
 *   POST /basics/admin/payment      admin: { userId, issue, payment } confirm, { userId, issue, void: true } reverse
 *   POST /basics/admin/holds       admin: { userId, holds: "005 008", rosterRev } set the held lines, "" clears
 *   GET  /basics/admin/shipped      admin: last boxes sent, operators ON and OFF STRENGTH
 *   POST /basics/admin/tracking     admin: { userId, issue, was, tracking } correct a number after dispatch
 *   GET  /basics/admin/envelope     admin: COGS envelope (COGS never leaves server otherwise)
 *
 * Record lives in user.metadata.basics; User.save() keeps other metadata writers off it. Billing is LEDGERED only: no payment
 * processor is connected, nothing is charged.
 */
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { Op, type SaveOptions, type Transaction } from 'sequelize'
import {
  amendRoster, applyEvent, baselineState, confirmPayment, correctTracking, normalizePayment, normalizeRecord, setHolds, shippedRows, validateRoster, voidPayment,
  type ApplyResult, type BasicRecord, type RationEvent, type Roster,
} from '#shared/basics/engine'
import { nextIssueCard } from '#shared/basics/card'
import { envelope } from '#server/basics/cogs'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

const hasUsership = (user: FastifyRequest['user']) =>
  user.tags.some((t) => t.toLowerCase() === 'usership')

const load = (user: FastifyRequest['user']): BasicRecord =>
  normalizeRecord(
    (user.metadata as any)?.basics,
    baselineState(hasUsership(user))
  )

const save = async (user: FastifyRequest['user'], record: BasicRecord, transaction: Transaction) => {
  await user.set({ metadata: { ...(user.metadata || {}), basics: record } }).save({ transaction, basicsWrite: true } as SaveOptions)
}

const view = (r: BasicRecord) => ({ basic: r, card: nextIssueCard(r) })

export default async (fastify: FastifyInstance) => {
  // Read-check-write under a row lock: simultaneous clicks must not apply an event twice.
  const applyLocked = (
    userId: string,
    change: (rec: BasicRecord, user: FastifyRequest['user']) => ApplyResult,
    paymentRef = ''
  ) =>
    fastify.sequelize.transaction(async (transaction) => {
      // One payment, one box, across all operators. The lock stops two dispatches racing on one reference.
      if (paymentRef) {
        await fastify.sequelize.query("SELECT pg_advisory_xact_lock(hashtext('basics-payment'))", { transaction })
        const spent = await fastify.models.User.count({
          where: { id: { [Op.ne]: userId }, metadata: { [Op.contains]: { basics: { paymentsUsed: [paymentRef] } } } } as any,
          transaction,
        })
        if (spent) return { ok: false as const, status: 409, error: 'PAYMENT REF ALREADY USED BY ANOTHER OPERATOR', record: null }
      }
      const user: any = await fastify.models.User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE })
      if (!user) return { ok: false as const, status: 404, error: 'OPERATOR NOT FOUND', record: null }
      const rec = load(user)
      const r = change(rec, user)
      if (!r.ok) return { ok: false as const, status: 409, error: r.error, record: rec }
      await save(user, r.record, transaction)
      return { ok: true as const, record: r.record }
    })

  fastify.get('/basics', async (req) => view(load(req.user)))

  const event = (path: string, ev: RationEvent) =>
    fastify.post(`/basics/${path}`, async (req: FastifyRequest<{ Body: any }>, reply) => {
      let roster: Roster | undefined
      if (ev === 'ROSTER_COMPLETE') {
        const v = validateRoster(req.body ?? {})
        if (!v.ok) return reply.status(400).send({ ok: false, errors: v.errors })
        roster = v.roster
      }
      const r = await applyLocked(req.user.id, (rec, user) => applyEvent(rec, ev, { now: new Date(), hasUsership: hasUsership(user), roster }))
      if (!r.ok) return reply.status(r.status).send({ ok: false, error: r.error, ...(r.record ? view(r.record) : {}) })
      return { ok: true, ...view(r.record) }
    })

  event('upgrade', 'UPGRADE')
  event('roster', 'ROSTER_COMPLETE')
  event('stand-down', 'STAND_DOWN')

  fastify.post<{ Body: any }>('/basics/roster/amend', async (req, reply) => {
    const r = await fastify.sequelize.transaction(async (transaction) => {
      const user: any = await fastify.models.User.findByPk(req.user.id, { transaction, lock: transaction.LOCK.UPDATE })
      const a = amendRoster(load(user), req.body ?? {}, new Date())
      if (a.ok) await save(user, a.record, transaction)
      return a
    })
    if (!r.ok) return reply.status(400).send({ ok: false, errors: r.errors })
    return { ok: true, ...view(r.record) }
  })

  // ── admin: fulfillment ──────────────────────────────────────────────────────
  const adminOnly = async (req: FastifyRequest, reply: any) => {
    if (!req.user.isAdmin()) return reply.status(403).send({ ok: false, error: 'S-2 ONLY' })
  }

  fastify.get('/basics/admin/queue', { preHandler: adminOnly }, async () => {
    const users = await fastify.models.User.findAll()
    const today = new Date().toISOString().slice(0, 10)
    return users
      .map((u: any) => ({ u, r: load(u) }))
      .filter(({ r }) => r.state === 'ON_STRENGTH' || r.state === 'STEADY_STATE')
      .map(({ u, r }) => ({
        userId: u.id,
        issue: r.issuesDispatched + 1,
        rosterRev: r.rosterRev,
        nextIssue: r.nextIssue,
        due: !!r.nextIssue && r.nextIssue <= today,
        // A final issue is already paid: a lapsed AI plan does not hold it.
        lapsed: !hasUsership(u) && !r.finalIssue,
        paid: r.paid,
        finalIssue: r.finalIssue,
        unsized: !r.roster?.sizing,
        holds: r.roster?.holds ?? [],
        card: nextIssueCard(r),
      }))
      .sort((a, b) => String(a.nextIssue).localeCompare(String(b.nextIssue)))
  })

  fastify.post<{ Body: { userId?: string; issue?: number; tracking?: string; payment?: string; rosterRev?: number } }>(
    '/basics/admin/dispatch',
    { preHandler: adminOnly },
    async (req, reply) => {
      const { userId, issue, tracking, payment, rosterRev } = req.body ?? {}
      if (typeof userId !== 'string' || !UUID.test(userId))
        return reply.status(404).send({ ok: false, error: 'OPERATOR NOT FOUND' })
      // Never breach the ceiling: no box leaves while any scheduled issue breaks
      // the USD 40 landed ceiling or the 60% margin floor.
      const env = envelope()
      if (!env.ok) return reply.status(409).send({ ok: false, error: `ENVELOPE BREACH: ${env.breach}` })
      const r = await applyLocked(
        userId,
        (rec, user) => applyEvent(rec, 'ISSUE_DISPATCHED', { now: new Date(), hasUsership: hasUsership(user), issue, tracking, payment, rosterRev }),
        normalizePayment(payment)
      )
      if (!r.ok) return reply.status(r.status).send({ ok: false, error: r.error })
      return { ok: true, basic: r.record, cogs: env.status }
    }
  )

  fastify.post<{ Body: { userId?: string; issue?: number; payment?: string; void?: boolean } }>(
    '/basics/admin/payment',
    { preHandler: adminOnly },
    async (req, reply) => {
      const { userId, issue, payment, void: reverse } = req.body ?? {}
      if (typeof userId !== 'string' || !UUID.test(userId))
        return reply.status(404).send({ ok: false, error: 'OPERATOR NOT FOUND' })
      const r = await applyLocked(
        userId,
        (rec) => (reverse === true ? voidPayment(rec, issue, new Date()) : confirmPayment(rec, payment, issue, new Date())),
        reverse === true ? '' : normalizePayment(payment)
      )
      if (!r.ok) return reply.status(r.status).send({ ok: false, error: r.error })
      return { ok: true, basic: r.record }
    }
  )

  fastify.post<{ Body: { userId?: string; holds?: string; rosterRev?: number } }>(
    '/basics/admin/holds',
    { preHandler: adminOnly },
    async (req, reply) => {
      const { userId, holds, rosterRev } = req.body ?? {}
      if (typeof userId !== 'string' || !UUID.test(userId))
        return reply.status(404).send({ ok: false, error: 'OPERATOR NOT FOUND' })
      const r = await applyLocked(userId, (rec) => setHolds(rec, holds, rosterRev, new Date()))
      if (!r.ok) return reply.status(r.status).send({ ok: false, error: r.error })
      return { ok: true, basic: r.record }
    }
  )

  fastify.get('/basics/admin/shipped', { preHandler: adminOnly }, async () => {
    const users = await fastify.models.User.findAll()
    return shippedRows(users.map((u: any) => ({ userId: u.id, record: load(u) })))
  })

  fastify.post<{ Body: { userId?: string; issue?: number; was?: string; tracking?: string } }>(
    '/basics/admin/tracking',
    { preHandler: adminOnly },
    async (req, reply) => {
      const { userId, issue, was, tracking } = req.body ?? {}
      if (typeof userId !== 'string' || !UUID.test(userId))
        return reply.status(404).send({ ok: false, error: 'OPERATOR NOT FOUND' })
      const r = await applyLocked(userId, (rec) => correctTracking(rec, issue, was, tracking, new Date()))
      if (!r.ok) return reply.status(r.status).send({ ok: false, error: r.error })
      return { ok: true, basic: r.record }
    }
  )

  fastify.get('/basics/admin/envelope', { preHandler: adminOnly }, async () => envelope())
}
