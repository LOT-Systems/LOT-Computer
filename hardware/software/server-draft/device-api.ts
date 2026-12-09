/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 *
 * DRAFT (session S0, 2026-12-09). NOT wired into the build. Spec: hardware/docs/07-LOT-API-CONNECTOR.md
 *
 * Integration (S1):
 *  1. Copy to src/server/routes/device-api.ts.
 *  2. In src/server/server.ts, register it as a SIBLING plugin (not inside the `/api` user plugin,
 *     whose onRequest hook requires a web session):
 *        fastify.register(deviceApiRoutes, { prefix: '/api/device/v1' })
 *  3. Add models Device + DeviceInbox (+ migration), and the LogEvent values
 *     'device_copy' | 'device_photo' | 'device_env' in src/shared/types.
 *  4. Port capsule decode from hardware/software/lot-bridge/src/{cbor,capsule}.js to #server/utils/capsule.
 */
import crypto from 'node:crypto'
import { FastifyInstance, FastifyRequest } from 'fastify'
import { MAX_LOG_TEXT_LENGTH } from '#shared/constants'
// S1: import { unpackCapsule, capsuleToLogRows, envLine } from '#server/utils/capsule'

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex')

export default async function deviceApiRoutes(fastify: FastifyInstance) {
  // Raw body for compressed session capsules
  fastify.addContentTypeParser('application/cbor+deflate', { parseAs: 'buffer', bodyLimit: 4096 }, (_req, body, done) =>
    done(null, body)
  )

  // Bearer device-token auth on everything except /pair
  fastify.decorateRequest('device', null)
  fastify.addHook('onRequest', async (req: any, reply) => {
    if (req.routeOptions?.url?.endsWith('/pair')) return
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    if (!token) return reply.code(401).send({ error: 'device token required' })
    const device = await (fastify.models as any).Device.findOne({ where: { tokenHash: sha256(token), revokedAt: null } })
    if (!device) return reply.code(401).send({ error: 'invalid device token' })
    req.device = device
  })

  fastify.post('/pair', async (req: FastifyRequest<{ Body: { deviceId: string; pairCode: string; fw?: string } }>, reply) => {
    const { deviceId, pairCode, fw } = req.body || ({} as any)
    if (!/^[0-9a-f]{16}$/.test(deviceId || '') || !/^\d{6}$/.test(pairCode || '')) return reply.code(400).send({ error: 'bad params' })
    const pending = await (fastify.models as any).DevicePairCode.findOne({ where: { code: pairCode } })
    if (!pending || pending.expiresAt < new Date()) return reply.code(403).send({ error: 'code expired' })
    const token = crypto.randomBytes(32).toString('base64url')
    await (fastify.models as any).Device.upsert({
      deviceId, userId: pending.userId, tokenHash: sha256(token), fwVersion: fw || null, revokedAt: null,
    })
    await pending.destroy()
    return { token, pollInterval: 600 }
  })

  fastify.get('/inbox', async (req: any) => {
    const { Op } = require('sequelize')
    const where: any = { deviceId: req.device.deviceId, deliveredAt: null }
    const rows = await (fastify.models as any).DeviceInbox.findAll({ where, order: [['createdAt', 'ASC']], limit: 3 })
    // S1: honour ?wait= via an in-process EventEmitter keyed by deviceId (long-poll ≤ 25 s)
    if (rows.length) await (fastify.models as any).DeviceInbox.update({ deliveredAt: new Date() }, { where: { id: { [Op.in]: rows.map((r: any) => r.id) } } })
    await req.device.update({ lastSeenAt: new Date() })
    return {
      messages: rows.map((r: any) => ({ id: r.id, text: r.text, kind: r.kind, at: r.createdAt })),
      cursor: rows.length ? rows[rows.length - 1].id : req.query.since || null,
      pollInterval: req.device.settings?.pollInterval || 600,
    }
  })

  fastify.post('/events', async (req: any, reply) => {
    // S1: const capsule = Buffer.isBuffer(req.body) ? unpackCapsule(req.body) : req.body
    const capsule = req.body
    if (!capsule || capsule.deviceId !== req.device.deviceId) return reply.code(400).send({ error: 'device mismatch' })
    const inbox = await (fastify.models as any).DeviceInbox.findAll({ where: { deviceId: req.device.deviceId } })
    const byId = new Map(inbox.map((m: any) => [m.id, m.text]))
    const logIds: string[] = []
    for (const ev of capsule.events || []) {
      if (ev.k === 'copy' && byId.has(ev.m)) {
        const log = await fastify.models.Log.create({
          userId: req.device.userId,
          event: 'device_copy' as any,
          text: String(byId.get(ev.m)).slice(0, MAX_LOG_TEXT_LENGTH),
          metadata: { deviceId: capsule.deviceId, messageId: ev.m, session: capsule.session },
        })
        logIds.push(log.id)
      } else if (ev.k === 'ack') {
        await (fastify.models as any).DeviceInbox.update({ ackAt: new Date() }, { where: { id: ev.m, deviceId: req.device.deviceId } })
      }
      // 'photo' → device_photo, after /upload lands (S1)
    }
    await req.device.update({ lastSeenAt: new Date(), battery: capsule.battery })
    return { accepted: (capsule.events || []).length, logIds }
  })
}
