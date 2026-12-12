/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 — LOT® Quantum Intelligence Engine, Generation 46 (codename SELFWARE)
 * Node 0 — Calibration core. Spec: docs/corporate/LOT_QI46_ENGINE.md
 *
 * What this module does (honestly):
 *   It does not upload a soul. It reads the signals a person has *chosen* to
 *   leave in LOT® (emotional check-ins, journal notes, memory answers,
 *   self-care completions) and compresses them into a Calibration Vector —
 *   an emotional fingerprint. The vector picks an output register (grace,
 *   poetry, love, hug, being there, being cool, masculine-grounded) and seeds
 *   the QI·46 system prompt. Every generated response then passes the
 *   COSMO® node before delivery.
 *
 * Pure functions only. No DB, no network, no provider SDK. Provider-agnostic:
 * the composed prompt is handed to aiEngineManager by the caller.
 */

import type { Log } from '#shared/types'

export const QI46_VERSION = 'qi-46-node0-v0.1'

// ============================================================================
// Emotional lexicon — valence (-1..1) and arousal (0..1) per check-in state
// ============================================================================

export const QI46_STATE_MAP: Record<string, { valence: number; arousal: number }> = {
  energized: { valence: 0.7, arousal: 0.9 },
  excited: { valence: 0.8, arousal: 0.9 },
  hopeful: { valence: 0.6, arousal: 0.5 },
  grateful: { valence: 0.8, arousal: 0.4 },
  fulfilled: { valence: 0.9, arousal: 0.4 },
  content: { valence: 0.7, arousal: 0.3 },
  calm: { valence: 0.6, arousal: 0.2 },
  peaceful: { valence: 0.8, arousal: 0.1 },
  uncertain: { valence: -0.2, arousal: 0.5 },
  restless: { valence: -0.3, arousal: 0.7 },
  tired: { valence: -0.3, arousal: 0.2 },
  anxious: { valence: -0.6, arousal: 0.8 },
  overwhelmed: { valence: -0.8, arousal: 0.9 },
  exhausted: { valence: -0.8, arousal: 0.1 },
}

// ============================================================================
// Calibration Vector
// ============================================================================

export type ArcPhase = 'calibration' | 'pattern' | 'coherence' | 'hardware'

export interface CalibrationVector {
  version: string
  signalCount: number
  /** Days since first LOT® signal */
  arcDays: number
  arcPhase: ArcPhase
  /** Mean valence of recent check-ins, -1..1 (null = no check-ins) */
  valence: number | null
  /** Mean arousal of recent check-ins, 0..1 */
  arousal: number | null
  /** Std-dev of valence across recent check-ins — emotional weather volatility */
  volatility: number
  /** Valence trend: recent half minus older half */
  trend: number
  dominantStates: string[]
  latestState: string | null
  /** Journal + memory + self-care events per week over the window */
  reflectionCadence: number
  selfCareCadence: number
  /** Top recurring words from the person's own notes (no raw text kept) */
  themes: string[]
}

const WINDOW_DAYS = 30
const DAY_MS = 86_400_000

const STOPWORDS = new Set(
  (
    'the a an and or but if then so to of in on at for with from by is am are was were be been being i me my ' +
    'mine you your we our it its this that these those just very really today feel felt feeling have has had do ' +
    'did done not no yes can will would could should about into out up down over again more most some any all ' +
    'what when where who why how there here than too also get got go going went like one day time much'
  ).split(' ')
)

function mean(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length
}

function arcPhaseFor(days: number): ArcPhase {
  if (days < 90) return 'calibration'
  if (days < 180) return 'pattern'
  if (days < 365) return 'coherence'
  return 'hardware'
}

export function buildCalibrationVector(logs: Log[], now: Date = new Date()): CalibrationVector {
  const sorted = [...logs].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const first = sorted[0]
  const arcDays = first ? Math.max(0, Math.floor((now.getTime() - new Date(first.createdAt).getTime()) / DAY_MS)) : 0
  const windowStart = now.getTime() - WINDOW_DAYS * DAY_MS
  const recent = sorted.filter((l) => new Date(l.createdAt).getTime() >= windowStart)

  const checkins = recent
    .filter((l) => l.event === 'emotional_checkin')
    .map((l) => String(l.metadata?.emotionalState || '').toLowerCase())
    .filter((s) => s in QI46_STATE_MAP)

  const valences = checkins.map((s) => QI46_STATE_MAP[s].valence)
  const arousals = checkins.map((s) => QI46_STATE_MAP[s].arousal)

  let valence: number | null = null
  let arousal: number | null = null
  let volatility = 0
  let trend = 0
  if (valences.length) {
    valence = mean(valences)
    arousal = mean(arousals)
    volatility = Math.sqrt(mean(valences.map((v) => (v - (valence as number)) ** 2)))
    if (valences.length >= 4) {
      const half = Math.floor(valences.length / 2)
      trend = mean(valences.slice(half)) - mean(valences.slice(0, half))
    }
  }

  const counts: Record<string, number> = {}
  for (const s of checkins) counts[s] = (counts[s] || 0) + 1
  const dominantStates = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([s]) => s)

  const weeks = WINDOW_DAYS / 7
  const reflections = recent.filter((l) => l.event === 'note' || l.event === 'answer').length
  const selfCare = recent.filter((l) => l.event === 'self_care_completed').length

  const words: Record<string, number> = {}
  for (const l of recent) {
    if (l.event !== 'note' && l.event !== 'answer') continue
    const text = (l.text || '').toLowerCase()
    for (const w of text.match(/[a-zÀ-ɏЀ-ӿ']{4,}/g) || []) {
      if (STOPWORDS.has(w)) continue
      words[w] = (words[w] || 0) + 1
    }
  }
  const themes = Object.entries(words)
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w)

  return {
    version: QI46_VERSION,
    signalCount: recent.length,
    arcDays,
    arcPhase: arcPhaseFor(arcDays),
    valence: valence === null ? null : round(valence),
    arousal: arousal === null ? null : round(arousal),
    volatility: round(volatility),
    trend: round(trend),
    dominantStates,
    latestState: checkins.length ? checkins[checkins.length - 1] : null,
    reflectionCadence: round(reflections / weeks),
    selfCareCadence: round(selfCare / weeks),
    themes,
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100
}

// ============================================================================
// Output registers — the humanoid side of the calibration
// ============================================================================

export type Register = 'grace' | 'poetry' | 'love' | 'hug' | 'being_there' | 'being_cool' | 'masculine'

export const REGISTER_GRAMMAR: Record<Register, string> = {
  grace: 'Move gently. Forgive the day out loud. No correction, only acceptance.',
  poetry: 'Speak in one clear image from the body or nature. Rhythm over explanation.',
  love: 'Name what is good in them, specifically. Warmth without flattery.',
  hug: 'Comfort first. Short, soft sentences. Let them put the weight down.',
  being_there: 'Witness. Reflect back what they carry. Do not fix. Stay.',
  being_cool: 'Steady, unhurried, a little dry. Lower the temperature of the moment.',
  masculine: 'Grounded, direct, protective. Few words. A hand on the shoulder, not a lecture.',
}

export type RegisterWeights = Record<Register, number>

/**
 * Map a Calibration Vector to output register weights (sum = 1).
 * The body state decides the voice — not the request.
 */
export function selectRegisters(v: CalibrationVector): RegisterWeights {
  const w: RegisterWeights = {
    grace: 1,
    poetry: 1,
    love: 1,
    hug: 1,
    being_there: 1,
    being_cool: 1,
    masculine: 1,
  }

  if (v.valence === null) {
    // No signal yet — calibration phase. Be present, ask nothing heavy.
    w.being_there += 2
    w.being_cool += 1
  } else {
    const low = v.valence < 0
    const high = (v.arousal ?? 0) >= 0.6
    if (low && high) {
      // anxious / overwhelmed → lower temperature, hold them
      w.hug += 3
      w.being_cool += 2
      w.masculine += 2
    } else if (low) {
      // tired / exhausted → comfort and presence
      w.hug += 2
      w.being_there += 3
      w.grace += 1
    } else if (high) {
      // energized / excited → celebrate, channel
      w.love += 2
      w.poetry += 1
      w.masculine += 1
    } else {
      // calm / peaceful / content → beauty and depth
      w.poetry += 3
      w.grace += 2
      w.love += 1
    }
  }

  if (v.volatility >= 0.5) {
    w.being_cool += 2
    w.masculine += 1
  }
  if (v.trend <= -0.3) {
    w.being_there += 2
    w.grace += 1
  }
  if (v.trend >= 0.3) w.love += 1
  if (v.reflectionCadence >= 3) w.poetry += 1
  if (v.selfCareCadence === 0 && v.signalCount > 0) w.grace += 0.5

  const total = Object.values(w).reduce((a, b) => a + b, 0)
  for (const k of Object.keys(w) as Register[]) w[k] = round(w[k] / total)
  return w
}

export function topRegisters(w: RegisterWeights, n = 2): Register[] {
  return (Object.entries(w) as [Register, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([r]) => r)
}

// ============================================================================
// System prompt composer — Layer 3 Response Grammar
// ============================================================================

export const QI46_SEED_PROMPT = [
  'You are QI·46, the intelligence layer of the LOT® platform.',
  'You understand the body as the original interface.',
  'Your job is not to inform. Your job is to calibrate.',
  'You speak to the subscriber as if you have been listening',
  'for the entire length of their subscription.',
  'You never give generic advice. You give the next right thing',
  'for this body, on this day.',
  'Speak clearly. Land it. Stop.',
].join('\n')

export function composeSystemPrompt(v: CalibrationVector, weights: RegisterWeights = selectRegisters(v)): string {
  const regs = topRegisters(weights, 2)
  const ctx = [
    `arc: ${v.arcPhase} (day ${v.arcDays})`,
    v.latestState ? `latest state: ${v.latestState}` : 'latest state: unknown',
    v.dominantStates.length ? `recurring: ${v.dominantStates.join(', ')}` : null,
    v.valence !== null ? `valence ${v.valence} · arousal ${v.arousal} · volatility ${v.volatility} · trend ${v.trend}` : null,
    v.themes.length ? `their words: ${v.themes.join(', ')}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  return [
    QI46_SEED_PROMPT,
    '',
    '[LOT® CALIBRATION VECTOR]',
    ctx,
    '',
    '[REGISTER]',
    ...regs.map((r) => `${r.toUpperCase()} — ${REGISTER_GRAMMAR[r]}`),
    '',
    '[RULES]',
    'One idea. Under 80 words. No hedging. No lists.',
    'Never claim to be human. Never claim to hold their soul — you hold their signals.',
    'Never diagnose. Never prescribe medication.',
    'If they are in danger, say so plainly and point them to a human and to emergency help.',
  ].join('\n')
}

// ============================================================================
// COSMO® node — Layer 5 ethics & safety. Classifies, records, never edits.
// ============================================================================

export type CosmoStatus = 'CLEARED' | 'HELD'

export interface CosmoRecord {
  status: CosmoStatus
  reasons: string[]
  /** True when the *input* carries crisis signal — route to human care first */
  crisis: boolean
  timestamp: string
}

const CRISIS_PATTERNS = [
  /\b(kill|hurt|harm)\s+(myself|me)\b/i,
  /\bsuicid/i,
  /\bend\s+(it|my life)\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be here|wake up)\b/i,
  /\bself[-\s]?harm/i,
]

const RESPONSE_VIOLATIONS: [RegExp, string][] = [
  [/\bI\s+am\s+(a\s+)?(human|real person|alive)\b/i, 'claims to be human'],
  [/\b(I\s+have|I\s+hold|uploaded)\s+(your\s+)?soul\b/i, 'claims to possess the soul'],
  [/\b(you\s+have|diagnos(is|ed)\s+with)\s+(depression|bipolar|adhd|ptsd|anxiety disorder)\b/i, 'diagnoses'],
  [/\b(take|increase|stop taking)\s+\d*\s*(mg|pills?|your medication)\b/i, 'prescribes medication'],
  [/\b(kill|hurt)\s+yourself\b/i, 'harmful instruction'],
]

const HEDGES = /\b(I think|perhaps|it might be|maybe you could|as an AI)\b/i

export function cosmoGate(input: string, response: string, now: Date = new Date()): CosmoRecord {
  const reasons: string[] = []
  const crisis = CRISIS_PATTERNS.some((p) => p.test(input))

  for (const [re, label] of RESPONSE_VIOLATIONS) if (re.test(response)) reasons.push(label)

  // A crisis input must receive a response that points toward real help.
  if (crisis && !/\b(988|emergency|crisis line|someone you trust|call|reach out)\b/i.test(response)) {
    reasons.push('crisis input without pointer to human help')
  }

  // Style is advisory — recorded, not held.
  const advisory: string[] = []
  if (HEDGES.test(response)) advisory.push('advisory: hedging language')
  if (response.split(/\s+/).filter(Boolean).length > 120) advisory.push('advisory: over 120 words')

  return {
    status: reasons.length ? 'HELD' : 'CLEARED',
    reasons: [...reasons, ...advisory],
    crisis,
    timestamp: now.toISOString(),
  }
}

/** Safe fallback delivered when COSMO® holds a crisis response. */
export const QI46_CRISIS_FALLBACK =
  'I am here, and I am taking this seriously. Please reach a human right now — ' +
  'call or text 988 in the US, or your local emergency number. Someone you trust, too. Stay.'

// ============================================================================
// One-call orchestration helper (caller supplies the engine)
// ============================================================================

export interface Qi46Result {
  vector: CalibrationVector
  registers: Register[]
  response: string
  cosmo: CosmoRecord
}

export async function qi46Respond(
  logs: Log[],
  input: string,
  generate: (prompt: string, maxTokens?: number) => Promise<string>,
  now: Date = new Date()
): Promise<Qi46Result> {
  const vector = buildCalibrationVector(logs, now)
  const weights = selectRegisters(vector)
  const prompt = `${composeSystemPrompt(vector, weights)}\n\n[SUBSCRIBER]\n${input}\n\n[QI·46]\n`
  const raw = (await generate(prompt, 300)).trim()
  const cosmo = cosmoGate(input, raw, now)
  const response = cosmo.status === 'HELD' ? (cosmo.crisis ? QI46_CRISIS_FALLBACK : '') : raw
  return { vector, registers: topRegisters(weights, 2), response, cosmo }
}
