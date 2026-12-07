/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT API Connector — LOT Pager (SQUARE-01) hardware
 *
 * Two surfaces:
 *
 * 1. registerDeviceManagementRoutes(fastify)  — mounted inside /api (cookie session)
 *      POST   /api/devices/pair        → issue a device token (shown once)
 *      GET    /api/devices             → list paired devices
 *      DELETE /api/devices/:id         → revoke a device
 *      POST   /api/devices/page        → queue a manual page to the user's devices
 *
 * 2. deviceApiRoutes                   — mounted at /device-api/v1 (Bearer device token)
 *      GET    /inbox                   → pending pages (+ autonomous AI page if due)
 *      POST   /ack                     → mark pages delivered
 *      POST   /copy                    → "Copy" button → Log tab entry (event: device_copy)
 *      POST   /telemetry               → weather sensor + battery snapshot
 *
 * Payloads are deliberately tiny ("compressed"): a page is ≤ 64 chars so it
 * fits one 128×128 memory-LCD screen and one radio burst.
 */

import crypto from 'node:crypto'
import { FastifyInstance, FastifyRequest } from 'fastify'
import { Op } from 'sequelize'
import { aiEngineManager } from '#server/utils/ai-engines'
import type { Device, DeviceTelemetry } from '#server/models/device'

export const PAGE_MAX_CHARS = 64
const AUTO_PAGE_MIN_INTERVAL_MIN = 90
const MAX_DEVICES_PER_USER = 5

declare module 'fastify' {
  interface FastifyRequest {
    device?: Device
  }
}

export function hashDeviceToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/** Normalise any text into a single pager line (ASCII-safe, ≤ PAGE_MAX_CHARS). */
export function compressPage(text: string): string {
  const clean = String(text || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (clean.length <= PAGE_MAX_CHARS) return clean
  return clean.slice(0, PAGE_MAX_CHARS - 1).trimEnd() + '…'
}

/** Rule-based fallback pages, keyed to the user's local hour. */
export function rulePage(hour: number, tempC?: number | null): string {
  if (typeof tempC === 'number' && tempC >= 30) return 'Hot room. Drink water.'
  if (typeof tempC === 'number' && tempC <= 12) return 'Cold air. Layer up.'
  if (hour >= 6 && hour < 9) return 'Good morning. One intention?'
  if (hour >= 9 && hour < 11) return 'Coffee time!'
  if (hour >= 11 && hour < 13) return 'Stand up. Stretch. Breathe.'
  if (hour >= 13 && hour < 15) return 'Lunch. Away from the screen.'
  if (hour >= 15 && hour < 17) return 'Tea time. Slow down.'
  if (hour >= 17 && hour < 20) return 'Walk outside for 10 min.'
  if (hour >= 20 && hour < 23) return 'Write one line in your Log.'
  return 'Rest. Tomorrow is new.'
}

function localHour(timeZone: string | null | undefined): number {
  try {
    const h = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: timeZone || 'UTC',
    }).format(new Date())
    return parseInt(h, 10) % 24
  } catch {
    return new Date().getUTCHours()
  }
}

async function composeAutonomousPage(
  fastify: FastifyInstance,
  userId: string,
  timeZone: string | null | undefined,
  telemetry: DeviceTelemetry | undefined
): Promise<{ text: string; source: 'ai' | 'rule' }> {
  const hour = localHour(timeZone)
  const fallback = { text: rulePage(hour, telemetry?.tempC), source: 'rule' as const }
  try {
    const engine = aiEngineManager.getEngine('auto')
    const recent = await fastify.models.Log.findAll({
      where: { userId, event: { [Op.in]: ['note', 'emotional_checkin', 'device_copy'] } },
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['event', 'text', 'metadata'],
    })
    const context = recent
      .map((l) => `- ${l.event}: ${compressPage(l.text || JSON.stringify(l.metadata || {}))}`)
      .join('\n')
    const env =
      telemetry && typeof telemetry.tempC === 'number'
        ? `Room: ${telemetry.tempC.toFixed(1)}°C, ${Math.round(telemetry.humidity ?? 0)}% RH.`
        : ''
    const prompt = `You write one gentle pager notification for a calm, minimalist personal device (LOT).
Local hour: ${hour}:00. ${env}
Recent user log lines:
${context || '- (none)'}

Reply with ONLY the notification, max 40 characters, no quotes, no emoji. Examples: Coffee time! / Stand up and stretch. / Call someone you love.`
    const out = await engine.generateCompletion(prompt, 40)
    const text = compressPage(out.replace(/^["'\s]+|["'\s]+$/g, ''))
    if (!text) return fallback
    return { text, source: 'ai' }
  } catch {
    return fallback
  }
}

// ----------------------------------------------------------------------------
// 1. Management routes (cookie session; registered inside /api)
// ----------------------------------------------------------------------------

export function registerDeviceManagementRoutes(fastify: FastifyInstance) {
  fastify.post('/devices/pair', async (req: FastifyRequest, reply) => {
    const body = (req.body || {}) as { name?: string; serial?: string }
    const count = await fastify.models.Device.count({ where: { userId: req.user.id } })
    if (count >= MAX_DEVICES_PER_USER) {
      return reply.status(400).send({ error: `Device limit reached (${MAX_DEVICES_PER_USER})` })
    }
    const token = 'lotd_' + crypto.randomBytes(24).toString('hex')
    const device = await fastify.models.Device.create({
      userId: req.user.id,
      tokenHash: hashDeviceToken(token),
      name: String(body.name || 'LOT Pager').slice(0, 64),
      serial: body.serial ? String(body.serial).slice(0, 32) : null,
      metadata: {},
    })
    // The token is returned exactly once; it is not recoverable afterwards.
    return { device: device.toPublic(), token }
  })

  fastify.get('/devices', async (req: FastifyRequest) => {
    const devices = await fastify.models.Device.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'ASC']],
    })
    return { devices: devices.map((d) => d.toPublic()) }
  })

  fastify.delete('/devices/:id', async (req: FastifyRequest<{ Params: { id: string } }>, reply) => {
    const n = await fastify.models.Device.destroy({
      where: { id: req.params.id, userId: req.user.id },
    })
    if (!n) return reply.status(404).send({ error: 'Not found' })
    return { ok: true }
  })

  fastify.post('/devices/page', async (req: FastifyRequest, reply) => {
    const body = (req.body || {}) as { text?: string }
    const text = compressPage(body.text || '')
    if (!text) return reply.status(400).send({ error: 'text required' })
    const log = await fastify.models.Log.create({
      userId: req.user.id,
      event: 'device_page',
      text,
      metadata: { status: 'pending', source: 'manual' },
    })
    return { id: log.id, text }
  })
}

// ----------------------------------------------------------------------------
// 2. Device routes (Bearer token; registered at /device-api/v1)
// ----------------------------------------------------------------------------

export default async function deviceApiRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (req, reply) => {
    const auth = req.headers.authorization || ''
    const m = /^Bearer\s+(lotd_[a-f0-9]{48})$/.exec(auth)
    if (!m) {
      reply.status(401)
      throw new Error('Device token required')
    }
    const device = await fastify.models.Device.findOne({
      where: { tokenHash: hashDeviceToken(m[1]) },
    })
    if (!device) {
      reply.status(401)
      throw new Error('Unknown device')
    }
    req.device = device
    const fw = req.headers['x-lot-fw']
    await device.update({
      lastSeenAt: new Date(),
      ...(typeof fw === 'string' ? { firmwareVersion: fw.slice(0, 32) } : {}),
    })
  })

  // Pending pages. If none are pending and enough time has passed, compose an
  // autonomous page (AI engine, falling back to a rule) — e.g. "Coffee time!".
  fastify.get('/inbox', async (req: FastifyRequest) => {
    const device = req.device!
    const userId = device.userId
    let pending = await fastify.models.Log.findAll({
      where: { userId, event: 'device_page', metadata: { status: 'pending' } },
      order: [['createdAt', 'ASC']],
      limit: 5,
    })

    if (!pending.length) {
      const last = device.metadata?.lastAutoPageAt
      const due =
        !last || Date.now() - new Date(last).getTime() > AUTO_PAGE_MIN_INTERVAL_MIN * 60_000
      if (due) {
        const user = await fastify.models.User.findByPk(userId)
        const page = await composeAutonomousPage(
          fastify,
          userId,
          user?.timeZone,
          device.metadata?.telemetry
        )
        const log = await fastify.models.Log.create({
          userId,
          event: 'device_page',
          text: page.text,
          metadata: { status: 'pending', source: page.source, deviceId: device.id },
        })
        await device.update({
          metadata: { ...device.metadata, lastAutoPageAt: new Date().toISOString() },
        })
        pending = [log]
      }
    }

    return {
      t: Math.floor(Date.now() / 1000),
      pages: pending.map((l) => ({ id: l.id, text: compressPage(l.text || '') })),
      next: 600, // seconds until the device should poll again
    }
  })

  fastify.post('/ack', async (req: FastifyRequest) => {
    const device = req.device!
    const ids = (((req.body || {}) as { ids?: unknown }).ids || []) as unknown[]
    const valid = ids.filter((x): x is string => typeof x === 'string').slice(0, 20)
    if (!valid.length) return { ok: true, acked: 0 }
    const logs = await fastify.models.Log.findAll({
      where: { id: { [Op.in]: valid }, userId: device.userId, event: 'device_page' },
    })
    for (const l of logs) {
      await l.update({
        metadata: { ...l.metadata, status: 'delivered', deliveredAt: new Date().toISOString(), deviceId: device.id },
      })
    }
    return { ok: true, acked: logs.length }
  })

  // The physical "Copy" button: writes the currently shown page into the Log tab.
  fastify.post('/copy', async (req: FastifyRequest, reply) => {
    const device = req.device!
    const body = (req.body || {}) as { pageId?: string; text?: string }
    let text = compressPage(body.text || '')
    if (body.pageId) {
      const page = await fastify.models.Log.findOne({
        where: { id: body.pageId, userId: device.userId, event: 'device_page' },
      })
      if (page) {
        text = compressPage(page.text || text)
        await page.update({ metadata: { ...page.metadata, status: 'copied' } })
      }
    }
    if (!text) return reply.status(400).send({ error: 'Nothing to copy' })
    const log = await fastify.models.Log.create({
      userId: device.userId,
      event: 'device_copy',
      text,
      metadata: {
        deviceId: device.id,
        deviceName: device.name,
        pageId: body.pageId || null,
        telemetry: device.metadata?.telemetry || null,
      },
    })
    return { ok: true, id: log.id }
  })

  fastify.post('/telemetry', async (req: FastifyRequest) => {
    const device = req.device!
    const b = (req.body || {}) as Record<string, unknown>
    const num = (v: unknown, lo: number, hi: number) =>
      typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : undefined
    const telemetry: DeviceTelemetry = {
      tempC: num(b.tempC, -40, 85),
      humidity: num(b.humidity, 0, 100),
      pressureHpa: num(b.pressureHpa, 300, 1100),
      gasOhm: num(b.gasOhm, 0, 1e8),
      iaq: num(b.iaq, 0, 500),
      batteryPct: num(b.batteryPct, 0, 100),
      charging: typeof b.charging === 'boolean' ? b.charging : undefined,
      rssi: num(b.rssi, -120, 0),
      at: new Date().toISOString(),
    }
    await device.update({ metadata: { ...device.metadata, telemetry } })
    return { ok: true }
  })
}
