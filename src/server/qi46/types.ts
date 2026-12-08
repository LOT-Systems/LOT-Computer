/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 — Quantum Intelligence Engine, Generation 46 · codename SELFWARE
 * Shared types. Spec: docs/corporate/LOT_QI46_ENGINE.md (node 1).
 */

// ── Layer 0 · Corpus tagging schema (spec §IV Step 0.2) ──────────────────────
export type CorpusSource =
  | 'platform'
  | 'institute'
  | 'brand'
  | 'bioelectric'
  | 'consumable'
  | 'cosmo'
export type CorpusType = 'instruction' | 'example' | 'philosophy' | 'technical' | 'voice'
export type ArcPosition = '0-3mo' | '3-6mo' | '6-12mo' | '12mo+'
export type BodyState = 'calibration' | 'pattern' | 'coherence' | 'hardware'

export interface CorpusTags {
  source: CorpusSource
  type: CorpusType
  arc_position: ArcPosition
  body_state: BodyState
  cosmo_cleared: boolean
}

export interface CorpusPair {
  prompt: string
  completion: string
  tags: CorpusTags
  origin: string // repo-relative file path
}

// ── Layer 1 · Calibration — the "being" vector ───────────────────────────────
/** One emotional signal from a person (maps 1:1 to an emotional_checkin log). */
export interface BeingSignal {
  state: string // EmotionalState, free text tolerated
  intensity?: number // 1–10
  note?: string | null
  at: Date
  kind?: 'morning' | 'evening' | 'moment' | 'note'
}

/**
 * The BeingVector is QI·46's portrait of a person: not a copy of a soul, but a
 * compact, consented, explainable reading of how they have been feeling.
 */
export interface BeingVector {
  signals: number
  valence: number // -1 (heavy) … +1 (light)
  arousal: number // -1 (still) … +1 (charged)
  coherence: number // 0 … 1 — how steady the emotional weather is
  dominantStates: string[] // top 3
  recentTrend: 'rising' | 'falling' | 'steady' | 'unknown'
  lexicon: string[] // words the person uses about themselves
  arcPosition: ArcPosition
  bodyState: BodyState
  daysObserved: number
}

// ── Layer 3 · Response grammar — humanoid output registers ───────────────────
/** The seven registers QI·46 can speak in. Named by Vadik & Kuzya. */
export type Register =
  | 'grace' // softness without weakness
  | 'poetry' // image over instruction
  | 'love' // unconditional regard
  | 'hug' // physical-feeling comfort in words
  | 'being-there' // presence, witness, no fixing
  | 'being-cool' // light, easy, unbothered
  | 'steady' // masculine register: grounded, protective, few words

export interface Calibration {
  register: Register
  secondary: Register
  reason: string
  systemPrompt: string
  temperature: number
}

// ── Layer 5 · COSMO® node ───────────────────────────────────────────────────
export type CosmoVerdict = 'CLEARED' | 'HELD'
export interface CosmoRecord {
  verdict: CosmoVerdict
  checks: { childSafe: boolean; stressSafe: boolean; honest: boolean; voice: boolean }
  reasons: string[]
  at: string
}
