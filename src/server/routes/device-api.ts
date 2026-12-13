/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 *
 * LOT·PAGER device connector — /api/device
 * Spec: docs/hardware/LOT-PAGER-04-API-CONNECTOR.md
 *
 * Two auth modes share this prefix:
 *  - Site session (cookie, req.user)  → pair / list / revoke devices, push a notification
 *  - Device bearer token (JWT typ=lot-device) → inbox, copy, telemetry
 *
 * Device registry lives in user.metadata.devices (no migration needed).
 * Revoking a device removes it from the registry; its token stops working at once.
 */

import crypto from 'crypto'
import { Op } from 'sequelize'
import { FastifyInstance, FastifyRequest } from 'fastify'
import { jwt } from '#server/utils'
import { composePagerPulse, localClock, prunePulseKeys } from '#server/utils/pager-pulse'

export const DEVICE_TOKEN_TYPE = 'lot-device'
export const DEVICE_TEXT_MAX = 48 // 128×128 memory LCD, 3 lines × 16 chars
export const DEVICE_POLL_SECONDS = 300
const MAX_DEVICES_PER_USER = 4
// Per-device request budget (token bucket). A healthy pager makes ≤ 3 calls per wake.
const RATE_CAPACITY = 20
const RATE_REFILL_PER_SEC = 20 / 300 // 20 requests per 5 minutes
// A second Copy of the same notification within this window is treated as a double press.
const COPY_DEDUP_MS = 60 * 1000

// Log events that the pager is allowed to surface as autonomous notifications.
// Long-form events (assembly_directive, lot_ai_story, …) are NOT mapped yet: they need an
// AI summary to fit 48 chars — see roadmap Phase 2 "Pager Pulse" in LOT-PAGER-01.
export const DEVICE_NOTIFY_EVENTS = ['device_notify', 'badge_unlock']

type DeviceRecord = {
  id: string
  name: string
  createdAt: string
  lastSeenAt?: string
  fw?: string
  telemetry?: Record<string, number | string>
}

type DeviceUser = {
  id: string
  metadata: Record<string, any>
  save: () => Promise<unknown>
  changed: (key: string, value: boolean) => unknown
}

/** Compress any site text into a pager line: strip markup, collapse space, cut at a word boundary. */
export function compressForDevice(input: string | null | undefined, max = DEVICE_TEXT_MAX): string {
  if (!input) return ''
  const flat = String(input)
    .replace(/[*_#`>\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…'
}

function getDevices(user: DeviceUser): DeviceRecord[] {
  const list = user.metadata?.devices
  return Array.isArray(list) ? list : []
}

async function saveDevices(user: DeviceUser, devices: DeviceRecord[]) {
  user.metadata = { ...(user.metadata || {}), devices }
  user.changed('metadata', true)
  await user.save()
}

const buckets = new Map<string, { tokens: number; at: number }>()

/** Token bucket keyed by device id. In-memory: enough for one Node process (the LOT deploy). */
export function takeDeviceToken(deviceId: string, now = Date.now()): boolean {
  const b = buckets.get(deviceId) || { tokens: RATE_CAPACITY, at: now }
  b.tokens = Math.min(RATE_CAPACITY, b.tokens + ((now - b.at) / 1000) * RATE_REFILL_PER_SEC)
  b.at = now
  const ok = b.tokens >= 1
  if (ok) b.tokens -= 1
  buckets.set(deviceId, b)
  if (buckets.size > 10000) buckets.clear() // hard cap; resets budgets rather than grow unbounded
  return ok
}

function pickNumber(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : undefined
}

export default async (fastify: FastifyInstance) => {
  // ---------------------------------------------------------------------------
  // Resolve device bearer token (only on device-scoped routes)
  // ---------------------------------------------------------------------------
  async function authDevice(req: FastifyRequest, reply: any) {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    if (!token) return reply.status(401).send({ error: 'Missing device token' })
    const verified = await jwt.verify(token)
    if (!verified.success || verified.data?.typ !== DEVICE_TOKEN_TYPE) {
      return reply.status(401).send({ error: 'Invalid device token' })
    }
    const user = (await fastify.models.User.findByPk(verified.data.sub as string)) as unknown as DeviceUser | null
    if (!user) return reply.status(401).send({ error: 'Invalid device token' })
    const device = getDevices(user).find((d) => d.id === verified.data.did)
    if (!device) return reply.status(401).send({ error: 'Device revoked' })
    if (!takeDeviceToken(device.id)) {
      reply.header('Retry-After', '60')
      return reply.status(429).send({ error: 'Too many requests', pollSeconds: DEVICE_POLL_SECONDS })
    }
    ;(req as any).deviceUser = user
    ;(req as any).device = device
  }

  function requireSiteUser(req: FastifyRequest, reply: any) {
    if (!req.user) {
      reply.status(401).send({ error: 'Access denied' })
      return false
    }
    return true
  }

  /**
   * Pager Pulse: write at most one autonomous notification per poll into the Log as
   * device_notify, so it shows on the pager and in the site's Log tab at the same time.
   */
  async function runPagerPulse(user: DeviceUser, device: DeviceRecord) {
    const state = (user.metadata?.pagerPulse || {}) as { enabled?: boolean; keys?: string[] }
    if (state.enabled === false) return
    const { localDate, localHour } = localClock((user as any).timeZone)
    const pulse = composePagerPulse({
      localDate,
      localHour,
      telemetry: device.telemetry as any,
      sentKeys: state.keys,
    })
    if (!pulse) return
    const keys = prunePulseKeys([...(state.keys || []), pulse.key], localDate)
    user.metadata = { ...(user.metadata || {}), pagerPulse: { ...state, keys } }
    user.changed('metadata', true)
    await user.save()
    await fastify.models.Log.create({
      userId: user.id,
      event: 'device_notify',
      text: pulse.text,
      metadata: { source: 'pager_pulse', kind: pulse.kind, key: pulse.key },
    })
  }

  // ---------------------------------------------------------------------------
  // Site-session routes (cookie)
  // ---------------------------------------------------------------------------

  // Pair a new device → returns a long-lived bearer token (shown once).
  fastify.post('/pair', async (req: FastifyRequest<{ Body: { name?: string } }>, reply) => {
    if (!requireSiteUser(req, reply)) return
    const user = req.user as unknown as DeviceUser
    const devices = getDevices(user)
    if (devices.length >= MAX_DEVICES_PER_USER) {
      return reply.status(409).send({ error: `Device limit reached (${MAX_DEVICES_PER_USER})` })
    }
    const id = crypto.randomUUID()
    const name = compressForDevice(req.body?.name || 'LOT·PAGER', 24)
    const signed = await jwt.sign({ sub: user.id, did: id, typ: DEVICE_TOKEN_TYPE }, '365d')
    if (!signed.success) return reply.status(500).send({ error: 'Could not issue token' })
    await saveDevices(user, [...devices, { id, name, createdAt: new Date().toISOString() }])
    return { deviceId: id, name, token: signed.data, pollSeconds: DEVICE_POLL_SECONDS }
  })

  fastify.get('/devices', async (req, reply) => {
    if (!requireSiteUser(req, reply)) return
    return getDevices(req.user as unknown as DeviceUser)
  })

  fastify.delete('/devices/:id', async (req: FastifyRequest<{ Params: { id: string } }>, reply) => {
    if (!requireSiteUser(req, reply)) return
    const user = req.user as unknown as DeviceUser
    const devices = getDevices(user)
    const next = devices.filter((d) => d.id !== req.params.id)
    if (next.length === devices.length) return reply.status(404).send({ error: 'Not found' })
    await saveDevices(user, next)
    return { ok: true }
  })

  // Push a pager notification from the site (user, AI job, or scheduled task).
  fastify.post('/notify', async (req: FastifyRequest<{ Body: { text?: string } }>, reply) => {
    if (!requireSiteUser(req, reply)) return
    const text = compressForDevice(req.body?.text)
    if (!text) return reply.status(400).send({ error: 'text required' })
    const log = await fastify.models.Log.create({
      userId: req.user!.id,
      event: 'device_notify',
      text,
      metadata: { source: 'site' },
    })
    return { id: log.id, text }
  })

  // Pager Pulse on/off (autonomous rhythm and air notifications). Default: on.
  fastify.put('/pulse', async (req: FastifyRequest<{ Body: { enabled?: boolean } }>, reply) => {
    if (!requireSiteUser(req, reply)) return
    const user = req.user as unknown as DeviceUser
    const enabled = req.body?.enabled !== false
    user.metadata = {
      ...(user.metadata || {}),
      pagerPulse: { ...(user.metadata?.pagerPulse || {}), enabled },
    }
    user.changed('metadata', true)
    await user.save()
    return { enabled }
  })

  // ---------------------------------------------------------------------------
  // Device routes (bearer)
  // ---------------------------------------------------------------------------

  // Pager inbox: recent autonomous notifications, compressed to one screen each.
  fastify.get<{ Querystring: { since?: string } }>(
    '/inbox',
    { preHandler: authDevice },
    async (req) => {
      const user = (req as any).deviceUser as DeviceUser
      const device = (req as any).device as DeviceRecord
      await runPagerPulse(user, device)
      const sinceRaw = req.query?.since ? new Date(req.query.since) : null
      const since =
        sinceRaw && !isNaN(sinceRaw.getTime())
          ? sinceRaw
          : new Date(Date.now() - 24 * 60 * 60 * 1000)
      const logs = await fastify.models.Log.findAll({
        where: {
          userId: user.id,
          event: { [Op.in]: DEVICE_NOTIFY_EVENTS },
          createdAt: { [Op.gt]: since },
        },
        order: [['createdAt', 'DESC']],
        limit: 8,
      })
      const items = logs
        .map((l) => {
          const m = (l.metadata || {}) as Record<string, any>
          const raw = l.text || m.badgeName || m.badge || m.title || ''
          return {
            id: l.id,
            event: l.event,
            text: compressForDevice(raw),
            at: (l.createdAt as Date).toISOString(),
          }
        })
        .filter((x) => x.text)
      return { now: new Date().toISOString(), pollSeconds: DEVICE_POLL_SECONDS, items }
    }
  )

  // "Copy" button → signal back to the Log tab.
  fastify.post<{ Body: { text?: string; notificationId?: string } }>(
    '/copy',
    { preHandler: authDevice },
    async (req, reply) => {
      const user = (req as any).deviceUser as DeviceUser
      const device = (req as any).device as DeviceRecord
      const text = compressForDevice(req.body?.text, 280)
      if (!text) return reply.status(400).send({ error: 'text required' })
      const recent = await fastify.models.Log.findOne({
        where: {
          userId: user.id,
          event: 'device_copy',
          text,
          createdAt: { [Op.gt]: new Date(Date.now() - COPY_DEDUP_MS) },
        },
        order: [['createdAt', 'DESC']],
      })
      if (recent && ((recent.metadata || {}) as Record<string, any>).deviceId === device.id) {
        return { id: recent.id, deduped: true }
      }
      const log = await fastify.models.Log.create({
        userId: user.id,
        event: 'device_copy',
        text,
        metadata: {
          deviceId: device.id,
          deviceName: device.name,
          notificationId: req.body?.notificationId || null,
        },
      })
      return { id: log.id }
    }
  )

  // Sensor + battery telemetry. Stored on the device record (latest only) — never floods the Log.
  fastify.post<{ Body: Record<string, unknown> }>(
    '/telemetry',
    { preHandler: authDevice },
    async (req) => {
      const user = (req as any).deviceUser as DeviceUser
      const device = (req as any).device as DeviceRecord
      const b = req.body || {}
      const telemetry: Record<string, number | string> = {}
      for (const key of ['tempC', 'humidity', 'pressureHpa', 'gasKOhm', 'iaq', 'batteryPct', 'rssi']) {
        const n = pickNumber(b[key])
        if (n !== undefined) telemetry[key] = n
      }
      const devices = getDevices(user).map((d) =>
        d.id === device.id
          ? {
              ...d,
              lastSeenAt: new Date().toISOString(),
              fw: typeof b.fw === 'string' ? b.fw.slice(0, 32) : d.fw,
              telemetry,
            }
          : d
      )
      await saveDevices(user, devices)
      return { ok: true, pollSeconds: DEVICE_POLL_SECONDS }
    }
  )
}
