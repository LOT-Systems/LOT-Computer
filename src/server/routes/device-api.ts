/**
 * LOT-01 hardware connector — device ↔ lot-systems.com
 * Spec: docs/hardware/05-LOT-API-CONNECTOR.md (protocol v1)
 *
 *   deviceRoutes      → /api/device/v1/*  (firmware, Authorization: Bearer lot1_<48 hex>)
 *   deviceOwnerRoutes → /api/devices/*    (owner, existing session cookie)
 *
 * State lives in users.metadata.lotDevices (JSONB), so no migration is needed for the
 * 100-unit run. Only sha256(token) is stored.
 *
 * NOTE: this file is under src/server/, which .gitignore matches ("server/").
 * It must be added with `git add -f` (Session 01 lost it this way).
 */

import crypto from 'crypto'
import { FastifyInstance, FastifyRequest } from 'fastify'
import { QueryTypes } from 'sequelize'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'
import { sequelize } from '#server/utils/db'
import { aiEngineManager } from '#server/utils/ai-engines'
import { getLogContext } from '#server/utils/logs'

dayjs.extend(utc)
dayjs.extend(timezone)

export const PROTOCOL_VERSION = 1
export const MAX_DEVICES_PER_USER = 4
export const MAX_QUEUE = 16
export const NOTE_MAX = 64
export const POLL_IDLE_S = 900
export const POLL_BUSY_S = 60
const AI_CACHE_MS = 60 * 60 * 1000

export interface QueuedNote {
  id: string
  t: string
  p: number
  exp: number // unix seconds
  at: number // unix seconds, queued at
}

export interface DeviceTelemetry {
  t?: number
  h?: number
  p?: number
  iaq?: number
  b?: number
  at: number
}

export interface LotDevice {
  id: string
  name: string
  h: string // sha256(token), hex
  createdAt: string
  lastSeenAt?: string
  fw?: string
  last?: DeviceTelemetry
  q: QueuedNote[]
  // id of the last note handed out, so a rule note is not delivered twice
  lastNoteId?: string
}

// ---------------------------------------------------------------------------
// Pure helpers (exported for tests)
// ---------------------------------------------------------------------------

export const sha256 = (s: string) =>
  crypto.createHash('sha256').update(s).digest('hex')

export const newToken = () => 'lot1_' + crypto.randomBytes(24).toString('hex')

export const TOKEN_RE = /^lot1_[0-9a-f]{48}$/

/** Collapse whitespace, strip control chars, trim to NOTE_MAX. */
export function compressNote(text: unknown): string {
  if (typeof text !== 'string') return ''
  const clean = text
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (clean.length <= NOTE_MAX) return clean
  return clean.slice(0, NOTE_MAX - 1).trimEnd() + '…'
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Range-check + round telemetry. Out-of-range values are dropped. */
export function sanitizeTelemetry(body: any): Omit<DeviceTelemetry, 'at'> {
  const out: Omit<DeviceTelemetry, 'at'> = {}
  const take = (k: keyof typeof out, min: number, max: number) => {
    const v = Number(body?.[k])
    if (body?.[k] !== undefined && Number.isFinite(v) && v >= min && v <= max) {
      out[k] = round1(v)
    }
  }
  take('t', -40, 85)
  take('h', 0, 100)
  take('p', 300, 1100)
  take('iaq', 0, 500)
  take('b', 0, 100)
  return out
}

const CIRCADIAN: Array<[number, number, string]> = [
  [6, 30, 'Good morning. Water first.'],
  [10, 0, 'Coffee time!'],
  [12, 30, 'Lunch. Step away.'],
  [15, 0, 'Stretch. Breathe.'],
  [17, 30, 'Walk outside?'],
  [21, 30, 'Wind down. Screens off.'],
]

/**
 * Rule note for this moment, or null. Id is stable within one local hour,
 * so the device never buzzes twice for the same note.
 * Circadian notes fire in a 30-minute window after their slot.
 */
export function ruleMessage(
  last: DeviceTelemetry | undefined,
  local: dayjs.Dayjs
): { id: string; t: string; p: number } | null {
  const hourKey = local.format('YYYYMMDDHH')
  const sensor: Array<[boolean, string, string]> = [
    [last?.b !== undefined && last.b <= 10, 'bat', 'Battery low. Place on charger.'],
    [last?.iaq !== undefined && last.iaq > 150, 'iaq', 'Air is heavy. Open a window.'],
    [last?.h !== undefined && last.h < 25, 'dry', 'Dry air. Drink water.'],
    [last?.h !== undefined && last.h > 75, 'hum', 'Humid. Light layers today.'],
    [last?.p !== undefined && last.p < 1000, 'prs', 'Pressure falling. Rain likely.'],
  ]
  for (const [hit, key, t] of sensor) {
    // sensor notes: at most one per local day per kind
    if (hit) return { id: `r-${key}-${local.format('YYYYMMDD')}`, t, p: 1 }
  }
  const minutes = local.hour() * 60 + local.minute()
  for (const [h, m, t] of CIRCADIAN) {
    const slot = h * 60 + m
    if (minutes >= slot && minutes < slot + 30) {
      return { id: `c-${h}${m}-${hourKey}`, t, p: 1 }
    }
  }
  return null
}

/** Next note for a device: queue first (priority desc, then oldest), then rules. */
export function pickNote(
  dev: LotDevice,
  nowS: number,
  local: dayjs.Dayjs
): { note: { id: string; t: string; p: number } | null; fromQueue: boolean } {
  dev.q = (dev.q || []).filter((n) => n.exp > nowS)
  if (dev.q.length) {
    const sorted = [...dev.q].sort((a, b) => b.p - a.p || a.at - b.at)
    const n = sorted[0]
    return { note: { id: n.id, t: n.t, p: n.p }, fromQueue: true }
  }
  const rule = ruleMessage(dev.last, local)
  if (rule && rule.id !== dev.lastNoteId) return { note: rule, fromQueue: false }
  return { note: null, fromQueue: false }
}

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------

const devicesOf = (user: any): LotDevice[] =>
  Array.isArray(user?.metadata?.lotDevices) ? user.metadata.lotDevices : []

async function saveDevices(user: any, devices: LotDevice[], extra: Record<string, any> = {}) {
  const metadata = { ...(user.metadata || {}), ...extra, lotDevices: devices }
  await user.set({ metadata }).save()
}

async function findByToken(fastify: FastifyInstance, token: string) {
  const h = sha256(token)
  const rows = await sequelize.query<{ id: string }>(
    `SELECT id FROM users WHERE metadata->'lotDevices' @> CAST(:q AS jsonb) LIMIT 1`,
    { replacements: { q: JSON.stringify([{ h }]) }, type: QueryTypes.SELECT }
  )
  if (!rows.length) return null
  const user = await fastify.models.User.findByPk(rows[0].id)
  if (!user) return null
  const devices = devicesOf(user)
  const dev = devices.find((d) => d.h === h)
  return dev ? { user, devices, dev } : null
}

function bearer(req: FastifyRequest): string | null {
  const a = req.headers.authorization || ''
  const m = /^Bearer\s+(\S+)$/i.exec(a)
  return m && TOKEN_RE.test(m[1]) ? m[1] : null
}

// ---------------------------------------------------------------------------
// Device routes — /api/device/v1
// ---------------------------------------------------------------------------

export async function deviceRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (req: any, reply) => {
    const token = bearer(req)
    const found = token ? await findByToken(fastify, token) : null
    if (!found) {
      reply.status(401).send({ statusCode: 401, message: 'Unknown device' })
      return reply
    }
    req.lotDevice = found
  })

  fastify.get('/pull', async (req: any) => {
    const { user, devices, dev } = req.lotDevice
    const nowS = Math.floor(Date.now() / 1000)
    const tz = user.timeZone || 'UTC'
    let local: dayjs.Dayjs
    try {
      local = dayjs().tz(tz)
    } catch {
      local = dayjs().utc()
    }
    let { note, fromQueue } = pickNote(dev, nowS, local)
    let extra: Record<string, any> = {}

    if (!note && req.query?.ai === '1') {
      const cache = user.metadata?.lotAiNote
      if (cache && Date.now() - cache.at < AI_CACHE_MS) {
        if (cache.id !== dev.lastNoteId) note = { id: cache.id, t: cache.t, p: 0 }
      } else {
        try {
          const engine = aiEngineManager.getEngine('auto')
          const raw = await engine.generateCompletion(
            `Write one calm, practical nudge for a person at ${local.format('HH:mm')} local time. ` +
              `At most 32 characters. No quotes, no emoji. Example: Coffee time!`,
            24
          )
          const t = compressNote(raw.replace(/["“”]/g, '')).slice(0, 32)
          if (t) {
            const id = `ai-${local.format('YYYYMMDDHH')}`
            extra.lotAiNote = { id, t, at: Date.now() }
            note = { id, t, p: 0 }
          }
        } catch (e) {
          req.log.warn({ err: e }, 'device pull: AI note unavailable')
        }
      }
    }

    if (note) {
      if (fromQueue) dev.q = dev.q.filter((n: QueuedNote) => n.id !== note!.id)
      dev.lastNoteId = note.id
    }
    dev.lastSeenAt = new Date().toISOString()
    await saveDevices(user, devices, extra)

    return {
      v: PROTOCOL_VERSION,
      s: nowS,
      ...(note ? { m: note } : {}),
      n: dev.q.length ? POLL_BUSY_S : POLL_IDLE_S,
    }
  })

  fastify.post('/copy', async (req: any, reply) => {
    const { user, devices, dev } = req.lotDevice
    const t = compressNote(req.body?.t)
    if (!t) return reply.throw.badParams('t required')
    const context = await getLogContext(user).catch(() => ({}))
    const log = await fastify.models.Log.create({
      userId: user.id,
      event: 'device_copy',
      text: t,
      metadata: {
        deviceId: dev.id,
        deviceName: dev.name,
        noteId: typeof req.body?.id === 'string' ? req.body.id.slice(0, 40) : undefined,
      },
      context: context as any,
    })
    dev.lastSeenAt = new Date().toISOString()
    await saveDevices(user, devices)
    return { ok: true, id: log.id }
  })

  fastify.post('/telemetry', async (req: any) => {
    const { user, devices, dev } = req.lotDevice
    dev.last = { ...sanitizeTelemetry(req.body), at: Math.floor(Date.now() / 1000) }
    if (typeof req.body?.fw === 'string') dev.fw = req.body.fw.slice(0, 16)
    dev.lastSeenAt = new Date().toISOString()
    await saveDevices(user, devices)
    return { ok: true }
  })
}

// ---------------------------------------------------------------------------
// Owner routes — /api/devices (session cookie)
// ---------------------------------------------------------------------------

export async function deviceOwnerRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (req, reply) => {
    if (!req.user) {
      reply.status(401).send({ statusCode: 401, message: 'Access denied' })
      return reply
    }
  })

  fastify.get('/', async (req) =>
    devicesOf(req.user).map(({ id, name, createdAt, lastSeenAt, fw, last, q }) => ({
      id,
      name,
      createdAt,
      lastSeenAt,
      fw,
      last,
      queued: (q || []).length,
    }))
  )

  fastify.post('/pair', async (req: any, reply) => {
    const devices = devicesOf(req.user)
    if (devices.length >= MAX_DEVICES_PER_USER) {
      return reply.throw.conflict(`At most ${MAX_DEVICES_PER_USER} devices per account`)
    }
    const token = newToken()
    const dev: LotDevice = {
      id: crypto.randomUUID(),
      name: compressNote(req.body?.name).slice(0, 32) || 'LOT-01',
      h: sha256(token),
      createdAt: new Date().toISOString(),
      q: [],
    }
    await saveDevices(req.user, [...devices, dev])
    return { ok: true, id: dev.id, token }
  })

  fastify.delete('/:id', async (req: any, reply) => {
    const devices = devicesOf(req.user)
    const next = devices.filter((d) => d.id !== req.params.id)
    if (next.length === devices.length) return reply.throw.notFound()
    await saveDevices(req.user, next)
    return { ok: true }
  })

  fastify.post('/notify', async (req: any, reply) => {
    const t = compressNote(req.body?.t)
    if (!t) return reply.throw.badParams('t required')
    const ttl = Math.min(Math.max(Number(req.body?.ttl) || 3600, 60), 7 * 86400)
    const p = Math.min(Math.max(Math.round(Number(req.body?.p) || 1), 0), 3)
    const devices = devicesOf(req.user)
    if (!devices.length) return reply.throw.notFound('No paired devices')
    const nowS = Math.floor(Date.now() / 1000)
    let queued = 0
    for (const d of devices) {
      d.q = (d.q || []).filter((n) => n.exp > nowS)
      if (d.q.length >= MAX_QUEUE) continue
      d.q.push({ id: 'q-' + crypto.randomBytes(4).toString('hex'), t, p, exp: nowS + ttl, at: nowS })
      queued++
    }
    await saveDevices(req.user, devices)
    return { ok: true, queued }
  })
}
