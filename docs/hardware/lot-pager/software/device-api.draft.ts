/**
 * DRAFT: LOT Pager device connector for lot-systems.com (P2 deliverable).
 * Not compiled. docs/ is outside tsconfig "include". To ship it:
 *   1. Move to src/server/routes/device-api.ts
 *   2. Add models Device, DevicePairRequest, DeviceNotification + a migration (see 06 §3)
 *   3. Register in src/server/server.ts NEXT TO publicApiRoutes (outside the cookie-guarded /api plugin):
 *        fastify.register(deviceApiRoutes, { prefix: '/api/device/v1' })
 *   4. Add 'device_copy','device_capture','device_env','device_paired' to displayableEvents in GET /api/logs
 * Contract: docs/hardware/lot-pager/06-LOT-API-CONNECTOR.md · reference behaviour: software/device-sim.mjs
 */
import { FastifyInstance, FastifyRequest } from 'fastify'
import { Op } from 'sequelize'
import crypto from 'crypto'
import { models } from '#server/models'

const sha = (s: string) => crypto.createHash('sha256').update(s).digest('hex')
const now = () => Math.floor(Date.now() / 1000)

async function deviceAuth(req: FastifyRequest) {
  const m = /^Device (.+)$/.exec(String(req.headers.authorization || ''))
  if (!m) return null
  // @ts-expect-error: model added in P2
  const device = await models.Device.findOne({ where: { tokenHash: sha(m[1]), revokedAt: null } })
  if (device) device.update({ lastSeenAt: new Date() }).catch(() => {})
  return device
}

export default async function deviceApiRoutes(fastify: FastifyInstance) {
  // ── pairing (public) ──
  fastify.post('/pair/start', async (req) => {
    const { hw_id } = (req.body || {}) as { hw_id?: string }
    if (!hw_id || !/^SQ01-[0-9A-F]{6,12}$/.test(hw_id)) throw fastify.httpErrors?.badRequest?.('hw_id') ?? new Error('hw_id')
    const deviceCode = crypto.randomBytes(24).toString('base64url')
    const a = crypto.randomBytes(4).toString('hex').toUpperCase()
    const userCode = `${a.slice(0, 3)}-${a.slice(3, 7)}`
    // @ts-expect-error: model added in P2
    await models.DevicePairRequest.create({
      hwId: hw_id, userCode, deviceCodeHash: sha(deviceCode), status: 'pending',
      expiresAt: new Date(Date.now() + 600_000),
    })
    return { user_code: userCode, device_code: deviceCode, interval: 5, expires_in: 600 }
  })

  fastify.post('/pair/poll', async (req, reply) => {
    const { device_code } = (req.body || {}) as { device_code?: string }
    // @ts-expect-error: model added in P2
    const pr = await models.DevicePairRequest.findOne({
      where: { deviceCodeHash: sha(device_code || ''), expiresAt: { [Op.gt]: new Date() } },
    })
    if (!pr) return reply.status(400).send({ status: 'expired' })
    if (pr.status !== 'approved' || !pr.userId) return { status: 'pending' }
    const token = crypto.randomBytes(32).toString('base64url')
    // @ts-expect-error: model added in P2
    const [device] = await models.Device.upsert({ userId: pr.userId, hwId: pr.hwId, tokenHash: sha(token), revokedAt: null })
    await pr.destroy()
    await models.Log.create({ userId: pr.userId, event: 'device_paired', text: `LOT Pager ${pr.hwId} paired`, metadata: { deviceId: device.id } })
    const user = await models.User.findByPk(pr.userId)
    return { status: 'approved', device_token: token, device_id: device.id, tz: (user as any)?.timeZone || 'UTC' }
  })

  // ── authed device routes ──
  fastify.register(async (f) => {
    f.addHook('onRequest', async (req, reply) => {
      const device = await deviceAuth(req)
      if (!device) { reply.status(401); throw new Error('Access denied') }
      ;(req as any).device = device
    })

    f.get('/sync', async (req) => {
      const device = (req as any).device
      // @ts-expect-error: model added in P2
      const rows = await models.DeviceNotification.findAll({
        where: {
          userId: device.userId,
          deliveredAt: null,
          expiresAt: { [Op.gt]: new Date() },
          [Op.or]: [{ deviceId: null }, { deviceId: device.id }],
        },
        order: [['displayAt', 'ASC']],
        limit: 16,
      })
      // @ts-expect-error: model added in P2
      await models.DeviceNotification.update({ deliveredAt: new Date() }, { where: { id: rows.map((r: any) => r.id) } })
      const n = rows.map((r: any) => ({
        i: r.id, t: r.text, k: r.kind, p: r.priority,
        a: Math.floor(+r.displayAt / 1000), x: Math.floor(+r.expiresAt / 1000),
      }))
      const nextDue = n.find((m: any) => m.a > now())
      const next_poll_s = Math.max(120, Math.min(3600, nextDue ? nextDue.a - now() - 60 : 900))
      return { n, cursor: String(now()), next_poll_s, cfg: { quiet: [22, 7], max_day: 12 } }
    })

    f.post('/ack', async (req) => {
      const { ids = [] } = (req.body || {}) as { ids?: string[] }
      const device = (req as any).device
      // @ts-expect-error: model added in P2
      await models.DeviceNotification.update({ ackedAt: new Date() }, { where: { id: ids.slice(0, 32), userId: device.userId } })
      return { ok: true }
    })

    // The "Copy" button: writes to the user's Log tab
    f.post('/log', async (req, reply) => {
      const { kind, nid, txt } = (req.body || {}) as { kind?: string; nid?: string; txt?: string }
      if (kind !== 'copy' || typeof txt !== 'string' || txt.length > 280) return reply.status(400).send({ error: 'bad copy' })
      const device = (req as any).device
      const log = await models.Log.create({
        userId: device.userId,
        event: 'device_copy',
        text: txt,
        metadata: { deviceId: device.id, notificationId: nid ?? null, source: 'lot-pager' },
      })
      return { ok: true, log_id: log.id }
    })

    f.post('/telemetry', async (req) => {
      const body = (req.body || {}) as any
      const device = (req as any).device
      await device.update({ battery: body?.batt?.pct ?? null, rssi: body?.rssi ?? null, fwVersion: body?.fw ?? device.fwVersion })
      const lastEnv = await models.Log.findOne({
        where: { userId: device.userId, event: 'device_env', createdAt: { [Op.gt]: new Date(Date.now() - 3600_000) } },
      })
      if (!lastEnv && body?.env) {
        await models.Log.create({ userId: device.userId, event: 'device_env', metadata: { deviceId: device.id, env: body.env } })
      }
      return { ok: true }
    })

    f.get('/fw/latest', async (_req, reply) => reply.status(204).send())
  })
}
