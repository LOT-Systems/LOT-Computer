/**
 * LOT SYSTEMS CORPORATION
 * LOT Pager (SQUARE-01) connector: the API the hardware talks to.
 *
 *   /api/device/v1/*  device-token auth (Authorization: Device <token>), no cookies
 *   /api/devices/*    session-cookie auth, the user's side (pair, list, rename, revoke, test)
 *
 * Contract: docs/hardware/lot-pager/06-LOT-API-CONNECTOR.md
 * Reference behaviour: docs/hardware/lot-pager/software/device-sim.mjs
 */

import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { Op } from 'sequelize'
import crypto from 'crypto'
import { models } from '#server/models'
import type { Device, DeviceNotificationKind } from '#server/models/device'

// Log events this connector writes. Exported so GET /api/logs can whitelist them.
export const DEVICE_LOG_EVENTS = ['device_copy', 'device_capture', 'device_env', 'device_paired'] as const

const HW_ID_RE = /^SQ01-[0-9A-F]{6,12}$/
const USER_CODE_RE = /^[0-9A-F]{3}-[0-9A-F]{4}$/
const PAIR_TTL_MS = 10 * 60_000
const MAX_TEXT = 64
const MAX_COPY = 280
const SYNC_BATCH = 16
const DEFAULT_CFG = { quiet: [22, 7], max_day: 12 }

export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex')
const unix = (d: Date | number) => Math.floor(+d / 1000)

/** Compress a notification row into the 1-letter wire format (06 §2). */
export function packNotification(r: {
  id: string
  text: string
  kind: string
  priority: number
  displayAt: Date
  expiresAt: Date
}) {
  return { i: r.id, t: r.text, k: r.kind, p: r.priority, a: unix(r.displayAt), x: unix(r.expiresAt) }
}

/** When should the device next wake its radio? Just before the next due message, clamped 2 min…1 h. */
export function nextPollSeconds(packed: { a: number }[], nowS: number) {
  const nextDue = packed.find((m) => m.a > nowS)
  const raw = nextDue ? nextDue.a - nowS - 60 : 900
  return Math.max(120, Math.min(3600, raw))
}

/** Queue a message for a user's pager(s). Used by the test button now and the AI scheduler next. */
export async function enqueueDeviceNotification(opts: {
  userId: string
  text: string
  deviceId?: string | null
  kind?: DeviceNotificationKind
  priority?: 0 | 1 | 2
  displayAt?: Date
  ttlMinutes?: number
  source?: Record<string, any>
}) {
  const text = opts.text.trim().slice(0, MAX_TEXT)
  if (!text) throw new Error('Empty notification')
  const displayAt = opts.displayAt ?? new Date()
  return models.DeviceNotification.create({
    userId: opts.userId,
    deviceId: opts.deviceId ?? null,
    text,
    kind: opts.kind ?? 'ai',
    priority: opts.priority ?? 1,
    displayAt,
    expiresAt: new Date(+displayAt + (opts.ttlMinutes ?? 120) * 60_000),
    source: opts.source ?? {},
  })
}

function badRequest(reply: FastifyReply, error: string) {
  return reply.status(400).send({ error })
}

type DeviceRequest = FastifyRequest & { device: Device }

// ════════════════════════════════════════════════════════════════════════════
// Device side: /api/device/v1
// ════════════════════════════════════════════════════════════════════════════
export async function deviceApiRoutes(fastify: FastifyInstance) {
  // ── pairing (no auth): RFC 8628-style device-code flow ──
  fastify.post(
    '/pair/start',
    { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const { hw_id, fw } = (req.body || {}) as { hw_id?: string; fw?: string }
      if (!hw_id || !HW_ID_RE.test(hw_id)) return badRequest(reply, 'hw_id')
      const deviceCode = crypto.randomBytes(24).toString('base64url')
      const hex = crypto.randomBytes(4).toString('hex').toUpperCase()
      const userCode = `${hex.slice(0, 3)}-${hex.slice(3, 7)}`
      await models.DevicePairRequest.destroy({ where: { expiresAt: { [Op.lt]: new Date() } } })
      await models.DevicePairRequest.create({
        hwId: hw_id,
        fwVersion: typeof fw === 'string' ? fw.slice(0, 32) : null,
        userCode,
        deviceCodeHash: sha256(deviceCode),
        status: 'pending',
        expiresAt: new Date(Date.now() + PAIR_TTL_MS),
      })
      return { user_code: userCode, device_code: deviceCode, interval: 5, expires_in: PAIR_TTL_MS / 1000 }
    }
  )

  fastify.post(
    '/pair/poll',
    { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const { device_code } = (req.body || {}) as { device_code?: string }
      if (!device_code || typeof device_code !== 'string') return badRequest(reply, 'device_code')
      const pr = await models.DevicePairRequest.findOne({
        where: { deviceCodeHash: sha256(device_code), expiresAt: { [Op.gt]: new Date() } },
      })
      if (!pr) return reply.status(400).send({ status: 'expired' })
      if (pr.status !== 'approved' || !pr.userId) return { status: 'pending' }

      const token = crypto.randomBytes(32).toString('base64url')
      const existing = await models.Device.findOne({ where: { hwId: pr.hwId } })
      const fields = {
        userId: pr.userId,
        tokenHash: sha256(token),
        fwVersion: pr.fwVersion,
        revokedAt: null,
        lastSeenAt: new Date(),
      }
      const device = existing
        ? await existing.update(fields)
        : await models.Device.create({ hwId: pr.hwId, ...fields })
      await pr.destroy()
      await models.Log.create({
        userId: pr.userId,
        event: 'device_paired',
        text: `${device.name} ${device.hwId} paired`,
        metadata: { deviceId: device.id, source: 'lot-pager' },
      })
      const user = await models.User.findByPk(pr.userId)
      return {
        status: 'approved',
        device_token: token,
        device_id: device.id,
        tz: user?.timeZone || 'UTC',
      }
    }
  )

  // ── authed device routes ──
  fastify.register(async (f) => {
    f.addHook('onRequest', async (req, reply) => {
      const m = /^Device ([A-Za-z0-9_-]{20,128})$/.exec(String(req.headers.authorization || ''))
      const device = m
        ? await models.Device.findOne({ where: { tokenHash: sha256(m[1]), revokedAt: null } })
        : null
      if (!device) {
        reply.status(401)
        throw new Error('Access denied')
      }
      ;(req as DeviceRequest).device = device
      device.update({ lastSeenAt: new Date() }).catch(() => {})
    })

    f.get('/sync', { config: { rateLimit: { max: 60, timeWindow: '1 hour' } } }, async (req) => {
      const { device } = req as DeviceRequest
      const rows = await models.DeviceNotification.findAll({
        where: {
          userId: device.userId,
          deliveredAt: null,
          expiresAt: { [Op.gt]: new Date() },
          [Op.or]: [{ deviceId: null }, { deviceId: device.id }],
        },
        order: [['displayAt', 'ASC']],
        limit: SYNC_BATCH,
      })
      if (rows.length) {
        await models.DeviceNotification.update(
          { deliveredAt: new Date() },
          { where: { id: rows.map((r) => r.id) } }
        )
      }
      const user = await models.User.findByPk(device.userId)
      const n = rows.map(packNotification)
      const nowS = unix(Date.now())
      return {
        n,
        cursor: String(nowS),
        next_poll_s: nextPollSeconds(n, nowS),
        cfg: { ...DEFAULT_CFG, tz: user?.timeZone || 'UTC' },
      }
    })

    f.post('/ack', async (req) => {
      const { device } = req as DeviceRequest
      const { ids } = (req.body || {}) as { ids?: unknown }
      const list = Array.isArray(ids) ? ids.filter((x) => typeof x === 'string').slice(0, 32) : []
      if (list.length) {
        await models.DeviceNotification.update(
          { ackedAt: new Date() },
          { where: { id: list, userId: device.userId } }
        )
      }
      return { ok: true, acked: list.length }
    })

    // The "Copy" button: one press writes the on-screen text into the user's Log tab.
    f.post('/log', { config: { rateLimit: { max: 60, timeWindow: '1 hour' } } }, async (req, reply) => {
      const { device } = req as DeviceRequest
      const { kind, nid, txt, ts } = (req.body || {}) as {
        kind?: string
        nid?: string
        txt?: string
        ts?: number
      }
      if (kind !== 'copy') return badRequest(reply, 'kind')
      if (typeof txt !== 'string' || !txt.trim() || txt.length > MAX_COPY) return badRequest(reply, 'txt')
      const log = await models.Log.create({
        userId: device.userId,
        event: 'device_copy',
        text: txt.trim(),
        metadata: {
          deviceId: device.id,
          hwId: device.hwId,
          notificationId: typeof nid === 'string' ? nid : null,
          pressedAt: typeof ts === 'number' ? ts : null,
          source: 'lot-pager',
        },
      })
      return { ok: true, log_id: log.id }
    })

    f.post('/telemetry', async (req) => {
      const { device } = req as DeviceRequest
      const body = (req.body || {}) as {
        env?: Record<string, number>
        batt?: { pct?: number }
        rssi?: number
        fw?: string
      }
      const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null)
      await device.update({
        battery: num(body.batt?.pct) ?? device.battery,
        rssi: num(body.rssi) ?? device.rssi,
        fwVersion: typeof body.fw === 'string' ? body.fw.slice(0, 32) : device.fwVersion,
      })
      let logged = false
      if (body.env && typeof body.env === 'object') {
        // At most one environment row per hour per user, so the Log stays readable.
        const recent = await models.Log.findOne({
          where: {
            userId: device.userId,
            event: 'device_env',
            createdAt: { [Op.gt]: new Date(Date.now() - 3600_000) },
          },
        })
        if (!recent) {
          const env: Record<string, number> = {}
          for (const k of ['t', 'h', 'p', 'iaq', 'gas']) {
            const v = body.env[k]
            if (typeof v === 'number' && Number.isFinite(v)) env[k] = v
          }
          const parts = [
            env.t !== undefined ? `${env.t.toFixed(1)}°C` : null,
            env.h !== undefined ? `${Math.round(env.h)}% RH` : null,
            env.iaq !== undefined ? `IAQ ${Math.round(env.iaq)}` : null,
          ].filter(Boolean)
          await models.Log.create({
            userId: device.userId,
            event: 'device_env',
            text: parts.length ? `Pager reading: ${parts.join(' · ')}` : null,
            metadata: { deviceId: device.id, env, source: 'lot-pager' },
          })
          logged = true
        }
      }
      return { ok: true, logged }
    })

    // Camera capture waits on decision D-5 (privacy policy + tally LED). The route exists so firmware can probe it.
    f.post('/capture', async (_req, reply) =>
      reply.status(501).send({ error: 'capture disabled until D-5 is decided' })
    )

    // OTA: no signed firmware published yet.
    f.get('/fw/latest', async (_req, reply) => reply.status(204).send())
  })
}

// ════════════════════════════════════════════════════════════════════════════
// User side: /api/devices (registered inside the cookie-guarded user API)
// ════════════════════════════════════════════════════════════════════════════
export async function deviceUserRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (req) => {
    const devices = await models.Device.findAll({
      where: { userId: req.user.id, revokedAt: null },
      order: [['createdAt', 'ASC']],
    })
    return devices.map((d) => d.toPublic())
  })

  // The user types the code shown on the pager screen.
  fastify.post(
    '/pair',
    { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const raw = String(((req.body || {}) as { user_code?: string }).user_code || '')
      const userCode = raw.trim().toUpperCase()
      if (!USER_CODE_RE.test(userCode)) return badRequest(reply, 'user_code')
      const pr = await models.DevicePairRequest.findOne({
        where: { userCode, status: 'pending', expiresAt: { [Op.gt]: new Date() } },
      })
      if (!pr) return reply.status(404).send({ error: 'Code not found or expired' })
      await pr.update({ status: 'approved', userId: req.user.id })
      return { ok: true, hwId: pr.hwId }
    }
  )

  fastify.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string }
    const { name } = (req.body || {}) as { name?: string }
    if (typeof name !== 'string' || !name.trim() || name.length > 64) return badRequest(reply, 'name')
    const device = await models.Device.findOne({ where: { id, userId: req.user.id, revokedAt: null } })
    if (!device) return reply.status(404).send({ error: 'Not found' })
    await device.update({ name: name.trim() })
    return device.toPublic()
  })

  fastify.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string }
    const device = await models.Device.findOne({ where: { id, userId: req.user.id, revokedAt: null } })
    if (!device) return reply.status(404).send({ error: 'Not found' })
    await device.update({ revokedAt: new Date() })
    return { ok: true }
  })

  fastify.post(
    '/:id/test',
    { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const { id } = req.params as { id: string }
      const { text } = (req.body || {}) as { text?: string }
      const device = await models.Device.findOne({ where: { id, userId: req.user.id, revokedAt: null } })
      if (!device) return reply.status(404).send({ error: 'Not found' })
      const n = await enqueueDeviceNotification({
        userId: req.user.id,
        deviceId: device.id,
        text: typeof text === 'string' && text.trim() ? text : 'Coffee time!',
        kind: 'system',
        source: { via: 'settings-test' },
      })
      return { ok: true, id: n.id }
    }
  )
}
