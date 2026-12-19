/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Device API — "LOT Pager" hardware connector (v1)
 *
 * The LOT Pager is a 40 × 40 × 5 mm stainless steel device:
 *   - front: polished stainless steel (mirror)
 *   - back:  1.12" screen + camera + single "Copy" button
 *
 * Two route groups live here:
 *
 *   1. registerDevicePairingRoutes(fastify)   — mounted inside the cookie-authed
 *      /api scope. The user pairs / lists / revokes devices and queues
 *      pager messages from the site.
 *
 *        POST   /api/devices/pair            → { id, token }  (token shown once)
 *        GET    /api/devices                 → paired devices (no secrets)
 *        DELETE /api/devices/:id             → revoke
 *        POST   /api/devices/notify          → queue a pager message
 *
 *   2. deviceApiRoutes (default export)       — mounted at /api/device/v1 with
 *      Bearer device-token auth (no cookies; firmware cannot do OAuth/email).
 *
 *        GET    /api/device/v1/hello         → handshake, poll interval, clock
 *        GET    /api/device/v1/next          → next pager message (compressed)
 *        POST   /api/device/v1/ack           → message displayed/dismissed
 *        POST   /api/device/v1/copy          → "Copy" button → Log tab entry
 *        POST   /api/device/v1/telemetry     → weather sensor + battery
 *
 * Token format:  lotd_<deviceId>_<secret>   (secret = 32 random bytes, base64url)
 * Only sha256(token) is stored, in users.metadata.lotDevices[].tokenHash, and
 * the hash is mirrored in users.metadata.lotDeviceHashes[] for a JSONB
 * containment lookup. No DB migration required for the 100-unit run.
 *
 * Wire format is deliberately compact (single-letter keys) — the firmware
 * parses it on an ESP32-C3 with a 2 KB JSON buffer. See
 * docs/hardware/LOT-PAGER-API.md for the full contract.
 */

import crypto from 'crypto'
import { FastifyInstance, FastifyRequest } from 'fastify'
import { Op } from 'sequelize'
import dayjs from '#server/utils/dayjs'

export const DEVICE_API_VERSION = 1
export const PAGER_MAX_CHARS = 64
const MAX_DEVICES_PER_USER = 5
const MAX_QUEUE = 20
const DEFAULT_POLL_SECONDS = 600

/**
 * Adaptive poll interval (battery budget, see 05-ELECTRICAL §6):
 * 10 min during waking hours, 30 min at night (23:00–07:00 local).
 * * ≈ 112 wakes/day → ~9 days calculated (≥ 6 measured target) on the 100 mAh cell.
 */
export function pollSecondsFor(localHour: number): number {
  return localHour >= 23 || localHour < 7 ? 1800 : DEFAULT_POLL_SECONDS
}

export type PagerKind = 'nudge' | 'site' | 'system'

export interface PagerMessage {
  id: string
  text: string
  kind: PagerKind
  createdAt: string
  expiresAt: string | null
  ackedAt?: string | null
}

export interface LotDeviceRecord {
  id: string
  name: string
  tokenHash: string
  createdAt: string
  lastSeenAt: string | null
  firmware: string | null
  telemetry: DeviceTelemetry | null
}

export interface DeviceTelemetry {
  t: number | null // temperature °C
  h: number | null // relative humidity %
  p: number | null // pressure hPa
  b: number | null // battery %
  at: string
}

// ─── helpers ───────────────────────────────────────────────────────────────

export function hashDeviceToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function newDeviceToken(): { id: string; token: string } {
  const id = crypto.randomBytes(6).toString('hex')
  const secret = crypto.randomBytes(32).toString('base64url')
  return { id, token: `lotd_${id}_${secret}` }
}

/**
 * Pager text compression: fold to printable ASCII (the device font is a
 * 5×7 / 8×16 bitmap ASCII font), collapse whitespace, clamp to 64 chars.
 */
export function compressPagerText(input: string): string {
  const folded = String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (folded.length <= PAGER_MAX_CHARS) return folded
  return folded.slice(0, PAGER_MAX_CHARS - 1).trimEnd() + '~'
}

/**
 * Autonomous ambient nudges, chosen from the user's local time.
 * Deterministic and zero-cost (no AI call on the poll path). AI-generated
 * nudges are queued separately via POST /api/devices/notify or a scheduled
 * job (roadmap R3) and always take priority over these.
 */
export function ambientNudge(localHour: number, localMinute: number, dateKey: string): PagerMessage | null {
  const slots: Array<{ h: number; m: number; text: string }> = [
    { h: 7, m: 30, text: 'Good morning. Water first.' },
    { h: 10, m: 30, text: 'Coffee time!' },
    { h: 13, m: 0, text: 'Lunch. Step away from the screen.' },
    { h: 15, m: 30, text: 'Stand up. Breathe. 3 slow breaths.' },
    { h: 18, m: 30, text: 'Log one thing you learned today.' },
    { h: 22, m: 0, text: 'Wind down. Screens off soon.' },
  ]
  const nowMin = localHour * 60 + localMinute
  // Active for 45 minutes after each slot
  const slot = slots.find((s) => nowMin >= s.h * 60 + s.m && nowMin < s.h * 60 + s.m + 45)
  if (!slot) return null
  return {
    id: `amb-${dateKey}-${slot.h}${String(slot.m).padStart(2, '0')}`,
    text: slot.text,
    kind: 'nudge',
    createdAt: new Date().toISOString(),
    expiresAt: null,
  }
}

function getDevices(user: any): LotDeviceRecord[] {
  return Array.isArray(user?.metadata?.lotDevices) ? user.metadata.lotDevices : []
}

function getQueue(user: any): PagerMessage[] {
  return Array.isArray(user?.metadata?.lotPagerQueue) ? user.metadata.lotPagerQueue : []
}

function getAcked(user: any): string[] {
  return Array.isArray(user?.metadata?.lotPagerAcked) ? user.metadata.lotPagerAcked : []
}

async function saveMetadata(user: any, patch: Record<string, any>) {
  const metadata = { ...(user.metadata || {}), ...patch }
  await user.set({ metadata }).save()
}

function toWire(msg: PagerMessage) {
  // compact keys — see LOT-PAGER-API.md §3
  return { i: msg.id, t: msg.text, k: msg.kind, ts: Math.floor(new Date(msg.createdAt).getTime() / 1000) }
}

// ─── 1. user-side pairing routes (cookie auth, mounted inside /api) ────────

export function registerDevicePairingRoutes(fastify: FastifyInstance) {
  fastify.get('/devices', async (req: FastifyRequest) => {
    return getDevices(req.user).map(({ tokenHash, ...rest }) => rest)
  })

  fastify.post<{ Body: { name?: string } }>('/devices/pair', async (req, reply) => {
    const devices = getDevices(req.user)
    if (devices.length >= MAX_DEVICES_PER_USER) {
      reply.status(400)
      return { error: `Maximum ${MAX_DEVICES_PER_USER} devices per account` }
    }
    const { id, token } = newDeviceToken()
    const tokenHash = hashDeviceToken(token)
    const record: LotDeviceRecord = {
      id,
      name: compressPagerText(req.body?.name || 'LOT Pager').slice(0, 32) || 'LOT Pager',
      tokenHash,
      createdAt: new Date().toISOString(),
      lastSeenAt: null,
      firmware: null,
      telemetry: null,
    }
    const nextDevices = [...devices, record]
    await saveMetadata(req.user, {
      lotDevices: nextDevices,
      lotDeviceHashes: nextDevices.map((d) => d.tokenHash),
    })
    // The token is returned exactly once. It is entered into the device over
    // BLE provisioning (LOT Pager app / Web Bluetooth page) and never stored
    // in plaintext on the server.
    return { id, name: record.name, token }
  })

  fastify.delete<{ Params: { id: string } }>('/devices/:id', async (req, reply) => {
    const devices = getDevices(req.user)
    const nextDevices = devices.filter((d) => d.id !== req.params.id)
    if (nextDevices.length === devices.length) {
      reply.status(404)
      return { error: 'Device not found' }
    }
    await saveMetadata(req.user, {
      lotDevices: nextDevices,
      lotDeviceHashes: nextDevices.map((d) => d.tokenHash),
    })
    return { ok: true }
  })

  fastify.post<{ Body: { text: string; ttlMinutes?: number } }>('/devices/notify', async (req, reply) => {
    const text = compressPagerText(req.body?.text || '')
    if (!text) {
      reply.status(400)
      return { error: 'Empty message' }
    }
    const ttl = Math.min(Math.max(Number(req.body?.ttlMinutes) || 240, 1), 7 * 24 * 60)
    const msg: PagerMessage = {
      id: `site-${crypto.randomBytes(5).toString('hex')}`,
      text,
      kind: 'site',
      createdAt: new Date().toISOString(),
      expiresAt: dayjs().add(ttl, 'minute').toISOString(),
    }
    const queue = [...getQueue(req.user), msg].slice(-MAX_QUEUE)
    await saveMetadata(req.user, { lotPagerQueue: queue })
    return { ok: true, id: msg.id, text }
  })
}

/**
 * Server-side helper so scheduled jobs / AI engines can page a user's device.
 * Usage: await enqueuePagerMessage(user, 'Coffee time!', 'nudge')
 */
export async function enqueuePagerMessage(user: any, text: string, kind: PagerKind = 'system', ttlMinutes = 240) {
  const compressed = compressPagerText(text)
  if (!compressed || getDevices(user).length === 0) return null
  const msg: PagerMessage = {
    id: `${kind.slice(0, 3)}-${crypto.randomBytes(5).toString('hex')}`,
    text: compressed,
    kind,
    createdAt: new Date().toISOString(),
    expiresAt: dayjs().add(ttlMinutes, 'minute').toISOString(),
  }
  await saveMetadata(user, { lotPagerQueue: [...getQueue(user), msg].slice(-MAX_QUEUE) })
  return msg
}

// ─── 2. device-side routes (Bearer device token, mounted at /api/device/v1) ─

declare module 'fastify' {
  interface FastifyRequest {
    lotDevice?: LotDeviceRecord
    lotDeviceUser?: any
  }
}

export default async function deviceApiRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (req, reply) => {
    const auth = String(req.headers['authorization'] || '')
    const match = auth.match(/^Bearer\s+(lotd_[a-f0-9]{12}_[A-Za-z0-9_-]{20,})$/)
    if (!match) {
      reply.status(401)
      throw new Error('Device token required')
    }
    const tokenHash = hashDeviceToken(match[1])
    const user = await fastify.models.User.findOne({
      where: { metadata: { [Op.contains]: { lotDeviceHashes: [tokenHash] } } } as any,
    })
    const device = user ? getDevices(user).find((d) => d.tokenHash === tokenHash) : undefined
    if (!user || !device) {
      reply.status(401)
      throw new Error('Unknown or revoked device')
    }
    req.lotDevice = device
    req.lotDeviceUser = user
  })

  async function touchDevice(req: FastifyRequest, patch: Partial<LotDeviceRecord> = {}) {
    const user = req.lotDeviceUser
    const devices = getDevices(user).map((d) =>
      d.id === req.lotDevice!.id ? { ...d, ...patch, lastSeenAt: new Date().toISOString() } : d
    )
    await saveMetadata(user, { lotDevices: devices })
  }

  fastify.get('/hello', async (req: FastifyRequest) => {
    const user = req.lotDeviceUser
    const fw = String(req.headers['x-lot-firmware'] || '').slice(0, 24) || null
    await touchDevice(req, fw ? { firmware: fw } : {})
    return {
      v: DEVICE_API_VERSION,
      n: compressPagerText(user.firstName || 'Operator').slice(0, 16),
      tz: user.timeZone || 'UTC',
      now: Math.floor(Date.now() / 1000),
      poll: pollSecondsFor((user.timeZone ? dayjs().tz(user.timeZone) : dayjs()).hour()),
      max: PAGER_MAX_CHARS,
    }
  })

  fastify.get('/next', async (req: FastifyRequest) => {
    const user = req.lotDeviceUser
    const now = dayjs()
    const acked = new Set(getAcked(user))
    // 1) queued site / AI / system messages (FIFO, unexpired, un-acked)
    const queue = getQueue(user).filter(
      (m) => !acked.has(m.id) && (!m.expiresAt || dayjs(m.expiresAt).isAfter(now))
    )
    let msg: PagerMessage | null = queue[0] || null
    const local = user.timeZone ? now.tz(user.timeZone) : now
    // 2) ambient nudge from the user's local clock
    if (!msg) {
      const amb = ambientNudge(local.hour(), local.minute(), local.format('YYYYMMDD'))
      if (amb && !acked.has(amb.id)) msg = amb
    }
    // Prune expired queue entries opportunistically
    if (queue.length !== getQueue(user).length) {
      await saveMetadata(user, { lotPagerQueue: queue })
    }
    return { m: msg ? toWire(msg) : null, poll: pollSecondsFor(local.hour()) }
  })

  fastify.post<{ Body: { i: string } }>('/ack', async (req, reply) => {
    const id = String(req.body?.i || '').slice(0, 40)
    if (!id) {
      reply.status(400)
      return { error: 'Missing message id' }
    }
    const user = req.lotDeviceUser
    const acked = [...getAcked(user).filter((x) => x !== id), id].slice(-100)
    await saveMetadata(user, {
      lotPagerAcked: acked,
      lotPagerQueue: getQueue(user).filter((m) => m.id !== id),
    })
    await touchDevice(req)
    return { ok: true }
  })

  /**
   * "Copy" button: the message currently on screen is copied into the
   * user's Log tab on lot-systems.com as a `device_copy` log event.
   */
  fastify.post<{ Body: { i?: string; t?: string } }>('/copy', async (req, reply) => {
    const user = req.lotDeviceUser
    const text = compressPagerText(req.body?.t || '')
    if (!text) {
      reply.status(400)
      return { error: 'Nothing to copy' }
    }
    const log = await fastify.models.Log.create({
      userId: user.id,
      event: 'device_copy',
      text: `${text}`,
      metadata: {
        source: 'lot-pager',
        deviceId: req.lotDevice!.id,
        deviceName: req.lotDevice!.name,
        messageId: req.body?.i ? String(req.body.i).slice(0, 40) : null,
        telemetry: req.lotDevice!.telemetry || null,
      },
      context: {},
    } as any)
    await touchDevice(req)
    return { ok: true, id: log.id }
  })

  fastify.post<{ Body: { t?: number; h?: number; p?: number; b?: number } }>(
    '/telemetry',
    async (req) => {
      const num = (v: any, lo: number, hi: number) => {
        const n = Number(v)
        return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 10) / 10 : null
      }
      const telemetry: DeviceTelemetry = {
        t: num(req.body?.t, -40, 85),
        h: num(req.body?.h, 0, 100),
        p: num(req.body?.p, 300, 1100),
        b: num(req.body?.b, 0, 100),
        at: new Date().toISOString(),
      }
      await touchDevice(req, { telemetry })
      return { ok: true }
    }
  )
}
