/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT Device API (v1) — connector between LOT-systems.com and the
 * LOT Pager hardware (40 × 40 × 5 mm stainless steel unit).
 *
 * Spec: docs/hardware/06-LOT-API-CONNECTOR.md
 *
 * Auth model
 *   - Pairing:  a signed-in user calls POST /api/device/pair from the web app
 *               and receives a one-time device token `lotd_<userId>_<secret>`.
 *               Only the SHA-256 of the secret is stored, in users.metadata.devices.
 *   - Device:   every device call sends `Authorization: Bearer lotd_...`.
 *
 * Device endpoints (all compact JSON, short keys, sized for a pager MCU)
 *   GET  /api/device/v1/pager        → next pager message(s) for the screen
 *   POST /api/device/v1/copy         → "Copy" button: writes a `device_copy`
 *                                      entry to the user's Log tab
 *   POST /api/device/v1/telemetry    → weather/battery readings from the unit
 *   POST /api/device/push            → (web user) queue a custom pager message
 *   POST /api/device/pair            → (web user) create a device token
 *   POST /api/device/unpair          → (web user) revoke a device
 */

import crypto from 'crypto'
import { FastifyInstance, FastifyRequest } from 'fastify'

const TOKEN_PREFIX = 'lotd_'
const MAX_DEVICES_PER_USER = 4
const MAX_PAGER_QUEUE = 8
const MAX_PAGER_TEXT = 48 // characters that fit the 128 × 128 memory-LCD at 2 lines × 24

type StoredDevice = {
  id: string
  name: string
  secretHash: string
  createdAt: string
  lastSeenAt?: string
  fw?: string
}

type PagerMessage = {
  id: string
  t: string // text, ≤ MAX_PAGER_TEXT
  k: 'auto' | 'push' // kind
  ts: number // unix seconds
}

const sha256 = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex')

const safeEqualHex = (a: string, b: string) => {
  const ab = Buffer.from(a, 'hex')
  const bb = Buffer.from(b, 'hex')
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

const clip = (text: string) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  return clean.length > MAX_PAGER_TEXT
    ? clean.slice(0, MAX_PAGER_TEXT - 1) + '…'
    : clean
}

/** Hour (0–23) in the user's time zone without extra dayjs plugins. */
const localHour = (timeZone?: string | null) => {
  try {
    const h = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: timeZone || 'UTC',
    }).format(new Date())
    return Number(h) % 24
  } catch {
    return new Date().getUTCHours()
  }
}

/**
 * Autonomous pager message — deterministic, cheap, no AI call per poll.
 * The device polls every 15 min; one message per local time slot keeps the
 * screen calm ("pager", not "feed"). AI-written messages arrive through the
 * push queue (POST /api/device/push), which the site's engines can feed.
 */
export const autonomousPagerText = (hour: number, tempC?: number | null) => {
  if (hour >= 6 && hour < 9) return 'Good morning. Water first.'
  if (hour >= 9 && hour < 11) return 'Coffee time!'
  if (hour >= 11 && hour < 13) return 'Stand up. Look far away.'
  if (hour >= 13 && hour < 15) return 'Lunch. Slow down.'
  if (hour >= 15 && hour < 17) {
    if (typeof tempC === 'number' && tempC >= 18 && tempC <= 28)
      return 'Nice outside. Take a walk.'
    return 'Tea time.'
  }
  if (hour >= 17 && hour < 20) return 'Close the day. Write one line.'
  if (hour >= 20 && hour < 23) return 'Screens down. Read.'
  return 'Sleep. LOT is watching the time.'
}

async function authenticateDevice(fastify: FastifyInstance, req: FastifyRequest) {
  const header = String(req.headers.authorization || '')
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token.startsWith(TOKEN_PREFIX)) return null
  const rest = token.slice(TOKEN_PREFIX.length)
  const sep = rest.lastIndexOf('_')
  if (sep <= 0) return null
  const userId = rest.slice(0, sep)
  const secret = rest.slice(sep + 1)
  if (!/^[0-9a-f-]{36}$/i.test(userId) || secret.length < 32) return null

  const user = await fastify.models.User.findByPk(userId)
  if (!user) return null
  const devices: StoredDevice[] = (user.metadata as any)?.devices || []
  const hash = sha256(secret)
  const device = devices.find((d) => safeEqualHex(d.secretHash, hash))
  if (!device) return null
  return { user, device }
}

async function saveMetadata(user: any, patch: Record<string, any>) {
  user.set('metadata', { ...(user.metadata || {}), ...patch })
  user.changed('metadata', true)
  await user.save()
}

export default async (fastify: FastifyInstance) => {
  // ---------------------------------------------------------------- web side
  fastify.post(
    '/pair',
    async (req: FastifyRequest<{ Body: { name?: string } }>, reply) => {
      if (!req.user) return reply.status(401).send({ error: 'Access denied' })
      const user = req.user as any
      const devices: StoredDevice[] = user.metadata?.devices || []
      if (devices.length >= MAX_DEVICES_PER_USER) {
        return reply.status(409).send({ error: 'Device limit reached' })
      }
      const secret = crypto.randomBytes(24).toString('hex')
      const device: StoredDevice = {
        id: crypto.randomUUID(),
        name: clip(req.body?.name || 'LOT Pager').slice(0, 24),
        secretHash: sha256(secret),
        createdAt: new Date().toISOString(),
      }
      await saveMetadata(user, { devices: [...devices, device] })
      // The token is shown once; it is flashed to the device over BLE/USB.
      return {
        deviceId: device.id,
        token: `${TOKEN_PREFIX}${user.id}_${secret}`,
      }
    }
  )

  fastify.post(
    '/unpair',
    async (req: FastifyRequest<{ Body: { deviceId: string } }>, reply) => {
      if (!req.user) return reply.status(401).send({ error: 'Access denied' })
      const user = req.user as any
      const devices: StoredDevice[] = user.metadata?.devices || []
      await saveMetadata(user, {
        devices: devices.filter((d) => d.id !== req.body?.deviceId),
      })
      return { ok: true }
    }
  )

  fastify.post(
    '/push',
    async (req: FastifyRequest<{ Body: { text: string } }>, reply) => {
      if (!req.user) return reply.status(401).send({ error: 'Access denied' })
      const text = clip(req.body?.text || '')
      if (!text) return reply.status(400).send({ error: 'Empty message' })
      const user = req.user as any
      const queue: PagerMessage[] = user.metadata?.pagerQueue || []
      const msg: PagerMessage = {
        id: crypto.randomUUID(),
        t: text,
        k: 'push',
        ts: Math.floor(Date.now() / 1000),
      }
      await saveMetadata(user, {
        pagerQueue: [...queue, msg].slice(-MAX_PAGER_QUEUE),
      })
      return { ok: true, id: msg.id }
    }
  )

  // ------------------------------------------------------------- device side
  fastify.get(
    '/v1/pager',
    async (req: FastifyRequest<{ Querystring: { since?: string } }>, reply) => {
      const auth = await authenticateDevice(fastify, req)
      if (!auth) return reply.status(401).send({ e: 'auth' })
      const { user, device } = auth
      const meta: any = user.metadata || {}
      const since = Number(req.query?.since || 0)

      const queued: PagerMessage[] = (meta.pagerQueue || []).filter(
        (m: PagerMessage) => m.ts > since
      )
      const hour = localHour(user.timeZone)
      const slot = Math.floor(Date.now() / 1000 / 3600) // one auto message per hour
      const auto: PagerMessage = {
        id: `auto-${slot}`,
        t: clip(autonomousPagerText(hour, meta.deviceTelemetry?.tc)),
        k: 'auto',
        ts: slot * 3600,
      }
      const messages = queued.length ? queued : [auto]

      // Mark device as seen (lightweight; at most once per poll).
      const devices: StoredDevice[] = (meta.devices || []).map((d: StoredDevice) =>
        d.id === device.id ? { ...d, lastSeenAt: new Date().toISOString() } : d
      )
      await saveMetadata(user, { devices })

      // `n` = next poll in seconds — the server paces the fleet.
      return { m: messages, n: 900, now: Math.floor(Date.now() / 1000) }
    }
  )

  fastify.post(
    '/v1/copy',
    async (
      req: FastifyRequest<{ Body: { id?: string; t?: string; img?: string } }>,
      reply
    ) => {
      const auth = await authenticateDevice(fastify, req)
      if (!auth) return reply.status(401).send({ e: 'auth' })
      const { user, device } = auth
      const text = clip(req.body?.t || '')
      await fastify.models.Log.create({
        userId: user.id,
        event: 'device_copy',
        text: text ? `Copied from LOT Pager: ${text}` : 'Copied from LOT Pager.',
        metadata: {
          source: 'lot-pager',
          deviceId: device.id,
          messageId: req.body?.id || null,
          // Camera frames are never sent by default; `img` is an optional
          // on-device-compressed thumbnail reference (see firmware doc §6).
          hasImage: !!req.body?.img,
        },
        context: {},
      })
      return { ok: 1 }
    }
  )

  fastify.post(
    '/v1/telemetry',
    async (
      req: FastifyRequest<{
        Body: { tc?: number; rh?: number; hpa?: number; iaq?: number; bat?: number; fw?: string }
      }>,
      reply
    ) => {
      const auth = await authenticateDevice(fastify, req)
      if (!auth) return reply.status(401).send({ e: 'auth' })
      const { user, device } = auth
      const b = req.body || {}
      const num = (v: any) => (typeof v === 'number' && isFinite(v) ? v : null)
      const meta: any = user.metadata || {}
      await saveMetadata(user, {
        deviceTelemetry: {
          tc: num(b.tc),
          rh: num(b.rh),
          hpa: num(b.hpa),
          iaq: num(b.iaq),
          bat: num(b.bat),
          at: new Date().toISOString(),
        },
        devices: (meta.devices || []).map((d: StoredDevice) =>
          d.id === device.id ? { ...d, fw: String(b.fw || d.fw || '').slice(0, 16) } : d
        ),
      })
      return { ok: 1 }
    }
  )
}
