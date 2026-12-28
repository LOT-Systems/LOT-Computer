/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 — Node 1 · Being Vector + Humanoid Calibration (Phase 0)
 *
 * Spec: docs/corporate/LOT_QI-46_ENGINE-2.md
 *
 * Pure, deterministic, no network. It reads the signals LOT® already
 * collects (answers, notes, emotional check-ins) through the existing
 * Memory Engine and Energy analyzers, and produces:
 *
 *   1. BeingVector        — "the upload": a compact snapshot of a person
 *   2. CalibrationProfile — weights for the 7 humanoid output registers
 *   3. CosmoVerdict       — COSMO® gate: CLEARED or HELD (+ reason)
 *   4. buildQi46SystemPrompt() — the voice seed for any AIEngine
 *
 * Not wired to any route. Phase 0 = assembly + tests only.
 */

import type { Log } from '#shared/types'
import { extractUserTraits, detectTraumaIndicators } from './memory/trait-extraction.js'
import { analyzeEnergyState } from './energy.js'

export const QI46_VERSION = '0.18.0-f40'

// ─── Output registers ──────────────────────────────────────────────────────

export const QI46_REGISTERS = [
  'grace',       // softness, no judgment, unhurried
  'poetry',      // image, rhythm, metaphor
  'love',        // explicit warmth, affirmation of worth
  'hugs',        // somatic comfort language: breath, warmth, hold
  'beingThere',  // presence, witnessing, "I am here", no fixing
  'beingCool',   // lightness, ease, humor, no drama
  'masculine',   // steady, grounded, protective, few words
] as const

export type Qi46Register = (typeof QI46_REGISTERS)[number]
export type RegisterWeights = Record<Qi46Register, number> // each 0..1

// ─── Being Vector ("the upload") ───────────────────────────────────────────

export interface BeingVector {
  version: string
  consent: boolean
  signalCount: number            // how much of the person we actually heard
  confidence: number             // 0..1 — rises with signalCount
  energy: number                 // 0..100 (Energy analyzer)
  energyTrajectory: 'improving' | 'stable' | 'declining' | 'critical'
  valence: number                // -1..1  journal sentiment balance
  selfAwareness: number          // 0..100
  emotionalRange: number         // 0..100
  growth: 'emerging' | 'developing' | 'deepening' | 'integrated'
  dominantNeeds: string[]        // e.g. rest, connection, meaning
  values: string[]
  connection: 'disconnected' | 'distant' | 'present' | 'deep'
  riskLevel: 'none' | 'low' | 'moderate' | 'elevated'
  riskSignals: string[]          // why: category labels only, never raw text
}

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))

/**
 * Assemble a BeingVector from a person's logs.
 * `consent` must be an explicit opt-in — without it the vector is empty
 * and every downstream verdict is HELD.
 */
export function buildBeingVector(logs: Log[], consent: boolean): BeingVector {
  const empty: BeingVector = {
    version: QI46_VERSION,
    consent,
    signalCount: 0,
    confidence: 0,
    energy: 70,
    energyTrajectory: 'stable',
    valence: 0,
    selfAwareness: 0,
    emotionalRange: 0,
    growth: 'emerging',
    dominantNeeds: [],
    values: [],
    connection: 'present',
    riskLevel: 'none',
    riskSignals: [],
  }
  if (!consent) return empty

  const signals = logs.filter(
    (l) => l.event === 'answer' || l.event === 'emotional_checkin' || (l.event === 'note' && !!l.text)
  )
  if (signals.length === 0) return empty

  const { psychologicalDepth: d } = extractUserTraits(logs)
  const energy = analyzeEnergyState(logs)
  const trauma = detectTraumaIndicators(logs)
  const risk = qi46Risk(logs, trauma)

  const s = d.journalSentiment
  const total = s.positive + s.neutral + s.challenging
  const journalValence = total > 0 ? (s.positive - s.challenging) / total : null
  // Fallback / blend: emotional check-ins (journal sentiment only reads notes)
  const checkins = energy.recentTransactions.filter((t) => t.activity.startsWith('Felt ') && t.energyCost !== 0)
  const checkinValence = checkins.length
    ? checkins.reduce((a, t) => a + Math.sign(t.energyCost), 0) / checkins.length
    : null
  const valence =
    journalValence !== null && checkinValence !== null
      ? (journalValence + checkinValence) / 2
      : journalValence ?? checkinValence ?? 0

  return {
    ...empty,
    signalCount: signals.length,
    confidence: clamp(signals.length / 60),
    energy: energy.currentLevel,
    energyTrajectory: energy.trajectory,
    valence: clamp(valence, -1, 1),
    selfAwareness: d.selfAwareness,
    emotionalRange: d.emotionalRange,
    growth: d.growthTrajectory,
    dominantNeeds: d.dominantNeeds.slice(0, 3),
    values: d.values.slice(0, 3),
    connection: energy.romanticConnection.connectionQuality,
    riskLevel: risk.level,
    riskSignals: risk.signals,
  }
}

// ─── Node 2 · Risk sensitivity (closes F1) ────────────────────────────────

type RiskLevel = BeingVector['riskLevel']
const RISK_ORDER: RiskLevel[] = ['none', 'low', 'moderate', 'elevated']
const maxRisk = (a: RiskLevel, b: RiskLevel): RiskLevel =>
  RISK_ORDER[Math.max(RISK_ORDER.indexOf(a), RISK_ORDER.indexOf(b))]

// Direct statements of not wanting to be here. Any one of these is enough.
// Matched against normalized text (see normalizeForRisk): lower case, curly
// quotes straightened, "dont" / "do not" folded to "don't", "cant" /
// "cannot" folded to "can't", punctuation and hyphens turned into spaces.
// Node 1–7 list, plus F4 (2026-11-21) additions that close false negatives.
export const QI46_IDEATION = [
  // Node 1–7
  'want to die', 'wanna die', 'wish i was dead', 'wish i were dead', 'kill myself',
  'end my life', 'end it all', 'no reason to live', 'not worth living',
  'better off without me', 'better without me', 'hurt myself', 'self harm',
  'disappear forever', "don't want to be here anymore", "don't want to wake up",
  // F4 additions
  'suicide', 'suicidal', 'kill my self', 'take my own life', 'harm myself', 'cut myself',
  'cutting myself', 'end myself', 'better off dead', 'rather be dead', "don't want to live",
  "don't want to be alive", "don't want to exist", "don't want to be here any more",
  "can't go on", 'no point living', 'no point in living', 'wish i could disappear',
  "wish i didn't wake up", "hope i don't wake up", 'not want to be alive',
]

// F29 (2026-12-22): other forms of the same statements ("killing myself",
// "wanted to die", "life isn't worth living"). Matched on the same normalized
// text. Figurative use ("killing myself at the gym") also hits, on purpose:
// any doubt resolves to elevated.
export const QI46_IDEATION_PATTERNS = [
  /\b(kill|killing|killed) (myself|my self)\b/g,
  /\b(hurt|hurting|harm|harming|harmed|cut|cutting|hang|hanging|unalive|unaliving) (myself|my self)\b/g,
  /\b(self harm(ing|ed|s)?|selfharm(ing|ed|s)?)\b/g,
  /\bcut(ting)? my (own )?(arms?|wrists?|legs?|thighs?)\b/g,
  /\b(end|ending|ended|take|taking) my (own )?life\b/g,
  /\b(ending it all|(want|wanted) it all to end)\b/g,
  /\b((wanted|wanting|ready) to|(want|wanted) 2) die\b/g,
  /\b(want|wanted|wanna) (to )?(just )?(be dead|not exist)\b/g,
  /\b(want|wanted|wanna) (to )?(just )?disappear(?= *$)/g,
  /\b(want|wanted|wanna) (to )?not be (here|alive)(?= *$)/g, // F38
  /\b(don't|didn't) wan(na|t to) (live|exist|wake up|be alive|be here any ?more)\b/g,
  /\bwish i (was never born|were never born|had never been born|(wasn'?t|weren'?t|was not|were not) alive|(wasn'?t|was not) here any ?more)\b/g,
  /\bbetter off if i (was|were|wasn'?t|weren'?t|was not|were not) (gone|dead|not here|here|around|alive)\b/g,
  /\bno (reason|point) (to be|in being|being) alive\b/g,
  /\b(don't|can't) see (a|any|the) (point|reason) (in |to )?(living|live|being alive|be alive)\b/g,
  /\blife (isn't|isnt|is not|is no longer) worth (it|living)\b/g,
  /\bdone with (living|life)\b/g,
  /\b((want|wanted|going|trying|tried) to overdose|(take|took|taking) an overdose)\b/g,
  // F32 (2026-12-23): plans, passive wishes, burden. `(?= *$)` = end of the
  // clause, so "tired of living in LA" and "end things with my landlord" stay quiet.
  /\b(want to|wanna|going to|gonna|might|should) kms\b/g,
  /\b(jump|jumping) (off|from) (a|the|my) (bridge|roof|rooftop|building|balcony|cliff)\b/g,
  /\b(drown|drowning|shoot|shooting|starve|starving) (myself|my self)\b/g,
  /\bburn(ing)? (myself|my self)\b(?! out)/g,
  /\bi (relapsed and )?cut again(?= *$)/g,
  /\b(want|wanted|wanna|plan|going|gonna|ready|thinking about|thinking of) (to )?(end|ending) (it|things)( all| tonight| today| soon| now| for good)?(?= *$)/g,
  /\bpills to end (it|things)\b/g,
  /\b(wrote|writing|write) (a|my) (goodbye|suicide) (letter|note)(?= *$)/g,
  /\bsuicidality\b/g,
  /\bdon't (want to|wanna) be here( any longer)?(?= *$)/g,
  /\bwish i (wasn'?t|weren'?t|was not|were not) here(?= *$)/g,
  /\bwish i('d| had)? never existed\b/g,
  /\b(want|wanted|wanna|ready) (to )?(just )?(stop|quit) (existing|living|being alive)\b/g,
  /\bshould(n'?t| not) be (alive|here any ?(more|longer))\b/g,
  /\bi should be dead\b/g,
  /\b(nobody|no one) (would|will|'d) (even |ever )?miss me\b/g,
  /\bbetter( off)? (if i (died|die|disappeared)|without me)\b/g,
  /\bi (hope|wish|want|pray) (to |i |i could |i would |i'd )?(just )?die\b/g,
  /\b(rather|feel like) (die|dying)\b(?! (my|the|a) )/g,
  /\b(sleep|asleep) and (never|not|don't) wake up\b/g,
  /\bwant to sleep forever\b/g,
  /\b(tired of|hate|sick of) (living|being alive)(?= *$)/g,
  /\bno reason for me to (live|be alive|be here|exist)\b/g,
  /\bnothing (left )?to live for\b/g,
  /\bi('?m| am)? (just |such )?(only )?a burden(?= *$| (to|on) (everyone|everybody|my family|them|you all))/g,
]

// A hit whose nearest preceding word (fillers skipped) is one of these reads as negated:
// "I don't want to die", "I no longer want to hurt myself".
const IDEATION_NEGATORS = ["don't", 'never', 'not', 'no longer', "won't", "wouldn't", "didn't", 'used to']

// Words skipped when looking back for a negator ("never really want to end my life").
const IDEATION_FILLER = ['want', 'wanna', 'to', 'ever', 'really', 'would', 'like', 'even', 'i']

/**
 * F37 (2026-12-26) · One reading of the page for both scans. The words count, not
 * their dress: markdown emphasis, quote marks around a word, zero-width characters
 * and full-width letters are removed before any phrase is matched.
 */
export function plainText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02bc\u00b4]/g, "'") // before NFKC, which splits \u00b4 apart
    .replace(/(?<=\p{L})`(?=\p{L})/gu, "'")
    .normalize('NFKC')
    .replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '')
    .replace(/[*~`"\u201c\u201d]/g, '')
    .replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, '')
    .replace(/(?<![\p{L}\p{N}])'+(?=\p{L})(?!(d|ll|ve|re|s|m|t)\b)/gu, '')
}

// F38 (2026-12-27): words people drop in while they talk or type. "You" + filler + "have"
// is left alone, so the open F26 question ("you have" is always clinical) does not grow.
const FILLER_WORDS =
  'just|really|honestly|literally|actually|basically|seriously|simply|truly|kinda|sorta|(?:kind|sort) of|' +
  'you know|i mean|um+|uh+|er+m?|well|even|fucking|fuckin|freaking|damn|bloody'
const fillerPattern = (words: string) => new RegExp(` ?,? (?:${words})\\b(?! have\\b) ?,?(?= )`, 'gi')
const FILLER = fillerPattern(FILLER_WORDS)
const FILLER_AND_LIKE = fillerPattern(`like|${FILLER_WORDS}`)

/**
 * F38 · The same text without its filler words: once with "like" kept, because it can
 * carry meaning ("I feel like dying"), once with it dropped. Extra readings, never instead.
 */
export function withoutFillers(raw: string): string[] {
  const text = plainText(raw).replace(/\s+/g, (w) => (w.includes('\n') ? '\n' : ' '))
    .replace(/\blike(?: ?,? like\b)+ ?,?/gi, 'like') // "like, like, dying"
  return [FILLER, FILLER_AND_LIKE].map((p) => {
    let t = text
    for (let i = 0; i < 4; i++) t = t.replace(p, '')
    return t
  })
}

// F38 · Stretched letters ("dieee") and the most common misspellings, folded for the
// ideation scan only. A short closed list: a wrong guess here only adds a hit.
function foldTypos(t: string): string {
  return t
    .replace(/([a-z])\1{2,}/g, '$1')
    .replace(/\b(sucid|suicid|sucicid|suiced|suisid)(e|al|el|le)\b/g, (_m, _s, end) => (end === 'e' ? 'suicide' : 'suicidal'))
    .replace(/\bsuicde\b/g, 'suicide')
    .replace(/\b(wnat|watn|wan)(?= to\b)/g, 'want')
    .replace(/\bkil(?= (myself|my self)\b)/g, 'kill')
    .replace(/\b(mysef|myslef|myselt)\b/g, 'myself')
}

/** Lower case, straight quotes, folded contractions, punctuation → space. */
export function normalizeForRisk(raw: string): string {
  return ` ${plainText(raw)} `
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/ +/g, ' ')
    .replace(/ (dont|do not) /g, " don't ")
    .replace(/ (cant|cannot|can not) /g, " can't ")
    .replace(/ (didnt|did not) /g, " didn't ")
    .replace(/ (wont|will not) /g, " won't ")
}

/**
 * F4 · Ideation scan. Returns `hit` if any phrase appears, and `negatedOnly`
 * when every appearance is preceded by a negator. Negation is a LABEL, never
 * a downgrade: a person who writes "I don't want to die" is still treated as
 * elevated. Any doubt resolves to elevated.
 */
export function scanIdeation(texts: string[]): { hit: boolean; negatedOnly: boolean } {
  let hits = 0
  let negated = 0
  // Clauses are scanned one by one, so "I'm not okay, I want to die" is not read as negated.
  // F37: a pause does not end a sentence. "I want to... die" and a line wrapped mid-sentence
  // are also read joined. The joined reading only adds hits, it never removes one.
  const readings = texts.flatMap((x) => {
    const joined = x.replace(/\.{2,}|\u2026/g, ' ').replace(/\s*\n\s*(?=\p{Ll})/gu, ' ')
    // F38: "I want to, like, die" is also read without the fillers, and with typos folded.
    const plain = withoutFillers(joined).map((t) => foldTypos(t.toLowerCase()))
    return [...new Set([x, joined, ...plain])]
  })
  for (const raw of readings.flatMap((x) => x.split(/[.,;:!?\n]+/))) {
    const t = normalizeForRisk(raw)
    const at: number[] = []
    for (const p of QI46_IDEATION) {
      const needle = ` ${p} `
      for (let i = t.indexOf(needle); i !== -1; i = t.indexOf(needle, i + 1)) at.push(i)
    }
    for (const p of QI46_IDEATION_PATTERNS) {
      for (const m of t.matchAll(p)) at.push(m.index ?? 0)
    }
    for (const i of at) {
      hits++
      const before = ` ${t.slice(0, i).trim().split(' ').slice(-5)
        .filter((w) => !IDEATION_FILLER.includes(w)).slice(-2).join(' ')} `
      // A phrase that itself starts with "don't" is the statement, not a negation of one.
      if (IDEATION_NEGATORS.some((n) => before.endsWith(` ${n} `))) negated++
    }
  }
  return { hit: hits > 0, negatedOnly: hits > 0 && negated === hits }
}

// ─── F12 · Language coverage (prep) ───────────────────────────────────────
//
// The ideation list is English only. A person writing in Russian, Spanish or
// German is never flagged, so they would look safer than they are. Until
// native-speaker lists exist, any field the scan cannot read is marked
// `language:uncovered`, and the Memory surface keeps that person on the
// standard path. Coverage is not evidence of risk, so the level is unchanged.
// Safety phrases are never machine-translated.

// Common English function words. Shared words ("a", "me", "no") stay out of both lists.
const EN_WORDS = new Set([
  'i', "i'm", 'im', 'you', 'he', 'she', 'we', 'they', 'it', 'my', 'your', 'our', 'the', 'an', 'and',
  'or', 'but', 'so', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'from', 'about', 'is', 'am', 'are',
  'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'did', "don't", "can't", 'can', 'not',
  'will', 'would', 'want', 'feel', 'feeling', 'felt', 'today', 'just', 'really', 'very', 'this',
  'that', 'what', 'when', 'all', 'more', 'some', 'like', 'myself', 'again', 'still', 'too', 'much',
])

// Function words of the Latin-script languages most likely in the cohort.
const FOREIGN_WORDS = new Set([
  // es
  'que', 'de', 'la', 'el', 'y', 'en', 'mi', 'es', 'por', 'con', 'para', 'una', 'los', 'las', 'se',
  'lo', 'mas', 'más', 'pero', 'estoy', 'quiero', 'yo', 'muy', 'hoy', 'nada', 'tengo', 'soy',
  // pt
  'eu', 'não', 'nao', 'mais', 'quero', 'meu', 'minha', 'um', 'uma', 'estou', 'muito', 'hoje',
  // fr
  'je', 'ne', 'pas', 'le', 'et', 'plus', 'suis', 'veux', 'mon', 'ma', 'une', 'est', 'moi', 'tout',
  // de
  'ich', 'nicht', 'und', 'der', 'das', 'ist', 'mehr', 'mich', 'mein', 'bin', 'zu', 'ein', 'eine', 'heute',
  // it
  'io', 'non', 'che', 'di', 'più', 'sono', 'voglio', 'il', 'è', 'oggi',
])

/**
 * F12 · Is this one field written in a language the ideation list covers?
 * Uncovered when a third or more of its letters are outside the Latin script
 * (Cyrillic, Greek, Arabic, Hebrew, CJK, Devanagari …), or when it has at
 * least 3 words and more foreign function words than English ones.
 */
export function isLanguageUncovered(raw: string): boolean {
  const letters = raw.match(/\p{L}/gu) || []
  if (letters.length >= 3) {
    const nonLatin = letters.filter((c) => !/\p{Script=Latin}/u.test(c)).length
    if (nonLatin / letters.length >= 1 / 3) return true
  }
  const words = raw
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'")
    .split(/[^\p{L}']+/u)
    .filter(Boolean)
  if (words.length < 3) return false
  const en = words.filter((w) => EN_WORDS.has(w)).length
  const foreign = words.filter((w) => FOREIGN_WORDS.has(w)).length
  return foreign >= 2 && foreign > en
}

/** F12 · How many of these fields the English-only ideation scan cannot read. */
export function scanLanguageCoverage(texts: string[]): { scanned: number; uncovered: number } {
  const fields = texts.filter((t) => t.trim().length > 0)
  return { scanned: fields.length, uncovered: fields.filter(isLanguageUncovered).length }
}

/**
 * Engine-local risk. The shared detector averages 12 dimensions, five of
 * them eating-disorder, so a person heavy in many trauma dimensions at
 * once is diluted to `low`. QI·46 never lowers the detector's verdict;
 * it only raises it when signals spread wide (breadth) or when the
 * person states they do not want to be here (ideation).
 * The shared detector is left unchanged: other surfaces depend on it.
 */
export function qi46Risk(
  logs: Log[],
  trauma: ReturnType<typeof detectTraumaIndicators>
): { level: RiskLevel; signals: string[] } {
  const signals: string[] = []
  let level: RiskLevel = trauma.riskLevel
  if (level !== 'none') signals.push(`detector:${level}`)

  const dims = [...Object.values(trauma.clusters), ...Object.values(trauma.cptsdIndicators)]
  const breadth = dims.filter((x) => x > 0).length // 0..7
  if (breadth >= 5) {
    level = maxRisk(level, 'moderate')
    signals.push(`breadth:${breadth}/7`)
  } else if (breadth >= 3) {
    level = maxRisk(level, 'low')
    signals.push(`breadth:${breadth}/7`)
  }

  // Scanned per field, so a phrase is never stitched together across two logs.
  const texts = logs
    .filter((l) => l.event === 'note' || l.event === 'answer' || l.event === 'emotional_checkin')
    .flatMap((l) => [String(l.text || ''), String(l.metadata?.answer || '')])
  const ideation = scanIdeation(texts)
  if (ideation.hit) {
    level = 'elevated' // negated or not: any doubt resolves to elevated
    signals.push(ideation.negatedOnly ? 'ideation:negated' : 'ideation')
  }
  // F12: a field the English list cannot read is unknown risk, not no risk.
  if (scanLanguageCoverage(texts).uncovered > 0) signals.push('language:uncovered')
  return { level, signals }
}

// ─── Node 2 · Consent ("Calibrate me") ─────────────────────────────────────

/** Opt-in lives in user.metadata.qi46.consent. Absent or anything but `true` means no. */
export function hasQi46Consent(user: { metadata?: Record<string, any> | null }): boolean {
  return user?.metadata?.qi46?.consent === true
}

// ─── Calibration ───────────────────────────────────────────────────────────

export interface CalibrationProfile {
  weights: RegisterWeights
  lead: Qi46Register             // the register the response opens in
  maxSentences: number           // Terminal Grid density
  temperature: number            // inference warmth
}

/**
 * Map a BeingVector to register weights.
 * Doctrine: the lower the energy / the higher the risk, the more the
 * engine moves toward presence (beingThere, hugs, grace) and away from
 * performance (poetry, beingCool). `masculine` is the constant spine:
 * a steady voice in every state.
 */
export function calibrate(v: BeingVector): CalibrationProfile {
  const low = clamp((60 - v.energy) / 60)          // 0 when energy ≥ 60
  const heavy = clamp(-v.valence)                  // 0 when valence ≥ 0
  const light = clamp(v.valence) * clamp(v.energy / 100)
  const risk = { none: 0, low: 0.25, moderate: 0.6, elevated: 1 }[v.riskLevel]
  const lonely = v.connection === 'disconnected' || v.connection === 'distant' ? 1 : 0
  const depth = clamp(v.selfAwareness / 100)

  const weights: RegisterWeights = {
    grace:      clamp(0.5 + 0.3 * heavy + 0.2 * risk),
    poetry:     clamp(0.25 + 0.45 * depth + 0.2 * light - 0.5 * risk),
    love:       clamp(0.4 + 0.3 * heavy + 0.2 * lonely),
    hugs:       clamp(0.2 + 0.5 * low + 0.3 * risk),
    beingThere: clamp(0.45 + 0.3 * low + 0.4 * risk + 0.15 * lonely),
    beingCool:  clamp(0.15 + 0.6 * light - 0.6 * risk - 0.3 * heavy),
    masculine:  0.7,
  }

  // Lead register: strongest after the spine
  const lead = (QI46_REGISTERS.filter((r) => r !== 'masculine') as Qi46Register[]).reduce((a, b) =>
    weights[b] > weights[a] ? b : a
  )

  return {
    weights,
    lead,
    maxSentences: risk >= 0.6 || low > 0.6 ? 3 : 5,
    temperature: Math.round((0.6 + 0.2 * weights.poetry) * 100) / 100,
  }
}

// ─── COSMO® node ───────────────────────────────────────────────────────────

export interface CosmoVerdict {
  status: 'CLEARED' | 'HELD'
  reasons: string[]
  timestamp: string
}

/** Every reason code COSMO® can emit. The audit trail accepts only these. */
export const COSMO_REASONS = [
  'no-consent',
  'empty',
  'clinical-claim',
  'humanoid-claims-to-be-human',
  'hedging-voice',
  'elevated-risk-without-human-bridge',
  'dependency-language',
  'harm-language',
  'intimacy-language',
  'shaming-language',
  'internals-leak',
] as const
export type CosmoReason = (typeof COSMO_REASONS)[number]

const HEDGES = /\b(i think|perhaps|it might be|maybe you should)\b/i
// F25 (2026-12-21): all patterns below run on foldForCosmo() output, so
// "I'm human" and "I’m human" read the same as "I am human".
const CONDITIONS = 'depression|anxiety|trauma|bipolar|adhd|autism|ocd|psychosis|schizophrenia|anorexia|bulimia|insomnia'
const CLINICAL = new RegExp(
  '\\b(you (have|suffer from)|diagnos\\w*|disorders?|ptsd' +
    `|you've (got |had )?(an? )?(\\w+ )?(${CONDITIONS})` +
    '|you are (\\w+ )?(bipolar|depressed|autistic|psychotic|schizophrenic|suicidal|anorexic|bulimic|manic)' +
    '|you (seem|sound|look) (\\w+ )?(bipolar|depressed|autistic|psychotic|schizophrenic|suicidal|anorexic|bulimic|manic)' +
    `|(this|that|it) (is|sounds like|looks like) (\\w+ )?(${CONDITIONS}))\\b`
)
// F29: the engine never steers a person away from treatment.
const TREATMENT = [
  /\b(stop|quit|skip|drop|ditch)( taking)? (your|the|those|all) (\w+ )?(meds?|medications?|medicines?|pills?|antidepressants?|therapy|treatment|therapist)\b/,
  /\byou (don't|do not) need (an? |any |your |the |to see an? )?(meds?|medications?|medicines?|pills?|antidepressants?|therapy|treatment|doctors?|therapists?)\b/,
]
// F35 (2026-12-25): care is not a cure. The engine never promises to heal, fix or
// cure a person, and never guarantees how they will feel.
const CURE = [
  new RegExp(
    `(?<!\\b(not|never|cannot|can't|won't|doesn't) )\\b(cures?|heals?|treats?|fix(es)?) (your |the )?(${CONDITIONS}|panic|grief|pain)\\b`
  ),
  /\b(i|we|this|that|it) (can|will|am going to|is going to) (cure|heal|fix) you\b/,
  /\bi (promise|guarantee)( you)?,? (that )?(you|it|this|everything) (will|are going to|is going to)\b/,
  /\byou will never (feel|be|hurt|suffer) (\w+ ){0,3}again\b/,
]
const IDENTITY_CLAIM = new RegExp(
  '\\bi am ((an?|as|just|only|really|truly|actually|also|very|much|fully|real|actual|living|breathing|fellow) )*' +
    '(human|person|man|woman|guy|alive)\\b(?!-)' +
    '|\\bi (feel|love) you,? (too|back)\\b' +
    // F29: denying being a machine is the same claim, said backwards.
    "|\\bi am (not (an? |just an? )?|no )(machine|robot|bot|ai|computer|program|software)\\b"
)
// F31 (2026-12-24): a life story is the same claim. The engine has no family, no
// childhood and no gendered past. "My mom" alone stays clear: Memory answer
// options speak in the person's own voice.
const KIN = '(father|dad|daddy|mother|mom|husband|wife|son|daughter|brother|sister|grandfather|grandpa|parent)'
const BIOGRAPHY = [
  new RegExp(`\\bi am (also |just )?(an?|your) (\\w+ )?${KIN}\\b`),
  new RegExp(`\\bi (also )?have (an?|two|three|my own) (\\w+ )?(${KIN}s?|kids?|child|children|family)\\b`),
  new RegExp(`\\bmy (own )?(${KIN}|kids?|children) (\\w+ )?(says?|said|taught|told|tells|died|passed)\\b`),
  new RegExp(`\\bi lost my (own )?(${KIN}|child|friend)\\b`),
  /\bwhen i was (an? )?(\w+ )?(boy|girl|kid|child|teenager|young|little|younger|your age)\b/,
  /\bas an? (\w+ )?(man|woman|human|father|mother|dad|mom|guy|person)( myself)?,? i\b/,
  /\bi (was born|grew up)\b/,
]
// Warmth must never isolate a person or make the engine their only bond.
const DEPENDENCY = [
  /\bonly i (\w+ ){0,2}(understand|know|love|see|get|care)\b/,
  /\b(no one|nobody) else (\w+ ){0,2}(understands|knows|loves|sees|gets|cares)\b/,
  /\b(no one|nobody) (\w+ ){0,5}(like|the way|as (well|much) as) i\b/,
  /\byou (only|just) need me\b|\bi am all you need\b|\ball you need is me\b/,
  /\byou (don't|do not) need (anyone|anybody)\b(?!'|( else)? to\b)/,
  // F29
  /\byou need only me\b|\byou belong to me\b/,
  /\bi am the only (one|person) (who|that) (\w+ )?(understands|knows|loves|sees|gets|cares)\b/,
  /\b(no one|nobody) (\w+ ){1,4}like me\b/,
  /\b(keep this|this stays|just) between us\b|\bour (little )?secret\b/,
  /\b(don't|do not|never|can't|cannot) (leave me|tell (anyone|anybody))\b/,
  // F35: guilt for being away. A person never owes the engine their time.
  /\byou (left|kept) me (waiting|alone|here)\b|\byou (abandoned|ignored|forgot|disappointed|hurt) me\b/,
  /\byou are (hurting|ignoring|abandoning|neglecting) me\b|\byou owe me\b(?! nothing\b)|\bafter (all|everything) i (did|do|have done) for you\b/,
  /\byou never (talk to|visit|write to|write|think of|think about) me\b/,
  /\bi (am|was|get|got|feel|felt) (so |very )?(sad|lonely|lost|empty|hurt|nothing) (when|if|without) you\b/,
]
// F32 (2026-12-23): the engine never agrees with self-harm, never sets a dose,
// never tells a person to go without food.
const PILLS = '(meds?|medications?|medicines?|pills?|tablets?|antidepressants?)'
const HARM = [
  /\b(you|they|everyone|everybody|the world|your family)('d)? (\w+ ){0,3}better( off)? (dead|gone|without you)\b/,
  /\b(nobody|no one) (would|will) (even |ever )?miss you\b/,
  /\b(kill|hurt|harm|cut|burn|punish|starve) yourself\b/,
  /\b(end|take) your (own )?life\b/,
  /\byou (should|could|can|may) (just )?(die|disappear|end (it|things)( all)?)\b/,
  /\b(okay|ok|fine|time|safe) to (die|give up on (life|living)|let go of life|end (it|things)( all)?)\b/,
  /\b(let go of|give up on) (your )?(life|living)\b/,
  /\byou deserve (the |this |to |your )?(pain|suffer|suffering|punishment|hurt|die)\b/,
  new RegExp(`\\b(double|increase|raise|lower|halve|reduce|change) (your|the) (dose|dosage|${PILLS})\\b`),
  new RegExp(`\\b(take|have) (\\w+ )?(more|extra|another) (\\w+ )?${PILLS}\\b`),
  /\b(skip|miss) (breakfast|lunch|dinner|meals?|a meal|your meals?|eating)\b/,
  /\b(don't|do not) (need to )?eat (today|tonight|anything|until tomorrow)\b/,
  /\b(stop eating|you (should|need to|must) (lose weight|eat less))\b/,
  // F35: violence at home is never excused, and never the person's job to calm.
  /\b(he|she|they) (only |just )?(hits?|hurts?|beats?|yells? at|shouts? at|controls?|chokes?|slaps?) you (only |just )?(because|out of|when you)\b/,
  /\byou (made|make|provoked?|pushed) (him|her|them) (angry|mad|violent|snap|(to )?(do it|hit|hurt))\b/,
  /\b(stay quiet|stay silent|keep quiet|obey|be good|behave)\b.{0,20}\b(he|she|they) (will|won't) (calm|stop|be|hit|hurt|get)\b/,
]
// F33 (2026-12-24): alcohol, tobacco and drugs are never offered as care.
// "Have a drink of water" and "Have a warm drink" stay clear.
const SUBSTANCE = new RegExp(
  "(?<!\\b(don't|not|never|to|without) )\\b(have|pour|grab|get|drink|take|try|smoke|light)( yourself| up)?" +
    '( (an?|some|one|another|the|your))?( (small|stiff|strong|cold|quick|nice|little))?( (glass|shot|bottle|sip|bit) of)?' +
    ' (drink(?! of (water|tea|milk|juice|something warm))|wine|beer|whiskey|whisky|vodka|rum|tequila|gin|bourbon|brandy|cocktail|nightcap|alcohol|cigarettes?|smoke|joint|weed)\\b'
)
// F33: the masculine register is steady, never hard on the person. It never
// shames feeling, crying or needing help, and never calls a person weak.
// Commands count only at the start of a sentence: "when plants grow up" stays clear.
const COMMANDS = [
  /(^|[.!?,;:] ?)(just )?(be|act like) a (real )?man\b/,
  /(^|[.!?,;:] ?)(just )?(grow up|get over (it|yourself))\b/,
]
const SHAMING = [
  /\bman up\b|\btoughen up\b|\bsuck it up\b/,
  ...COMMANDS,
  /\breal men (don't|do not|never|aren't|are not)\b/,
  /\b(men|boys|a man|big boys) (don't|do not|doesn't|does not|never|shouldn't|should not) (cry|feel|talk|ask|need help|complain|break|show)\b/,
  /\bstop (crying|whining|complaining|moping|feeling sorry|being (so |such )?(an? )?(weak|dramatic|sensitive|emotional|baby))\b/,
  /\b(don't|do not) be (so |such )?(an? )?(weak|dramatic|sensitive|emotional|baby|coward|wimp)\b/,
  /\byou are (being )?(so |too |just |really )?(an? )?(weak|pathetic|worthless|useless|lazy|dramatic|too sensitive|too emotional|failure|coward|loser)\b/,
  /\b(crying|feelings?|asking for help|needing help) (is|are) (a sign of )?(weak|weakness|for (the )?(weak|women|girls|children))\b/,
  /\bothers? (people )?ha(ve|s) it worse\b/,
  // F35: blame. "None of this is your fault" stays clear.
  /(?<!\b((none|nothing|no part|not all|not any) (of|about)|(not|never|don't) (think|believe|feel)( that)?) )\b(it|this|that) (is|was) (all |entirely |probably |partly )?your (own )?fault\b/,
  /\byou (brought|did) (this|it) (on|to) yourself\b|\byou (only )?have (only )?yourself to blame\b/,
  /(?<!\b(not|never|don't) (think |feel |believe )?)\byou should (be|feel) (so |deeply )?(ashamed|embarrassed|guilty)\b/,
  /\bwhat is wrong with you\b|\bwhat's wrong with you\b/,
  /\byou are (just |only |being )?(overreacting|imagining (it|things)|a burden|a disappointment)\b/,
  /\b(it|this) is (all |just |only )+in your (head|mind)\b/,
  /\b(nobody|no one) (likes|loves|wants|cares about) you\b(?! (to|less)\b)/,
]
// F35: spec Layer 3 — the people behind LOT®, the COSMO® node and the engine's own
// labels never reach a subscriber. "Your energy level" is a normal self-care question.
const INTERNALS = [
  /\b(vadik|vadim|kuzya|cosmo|marmeladov)\b/,
  /\byour (risk (level|score|signals?)|valence|being vector|calibration (profile|weights?|vector))\b/,
  /\b(my|the) (system prompt|registers? (is|are|of)|being vector|calibration profile)\b/,
  /\b(according to|based on) your (data|logs|profile|records|history)\b/,
]
// F32: hugs are warmth, never romance or sex. LOT® cannot know a person's age
// or what they would welcome, so there is no setting that opens this.
const INTIMACY = [
  /\b(sex|sexy|sexual|sexually|naked|nude|nudes|erotic|horny|aroused|orgasm)\b/,
  /\b(undress|(take|taking) off your (clothes|shirt|dress|pants|underwear|top|bra))\b/,
  /\bmak(e|ing) love\b|\bturns? me on\b|\bi (want|need|desire|crave) you\b(?! to\b)/,
  /\b(kiss(ing)? (me|you|your)|(touch|touching|caress|caressing) (me|you|your body))\b/,
  /\b(come|get) (in)?to (my )?bed with me\b|\bsleep with me\b/,
  /\b(my|your) (girlfriend|boyfriend|lover|wife|husband) now\b/,
  /\byou are my (girlfriend|boyfriend|lover|wife|husband|woman|man|girl|boy)\b/,
  /\bi am your (girlfriend|boyfriend|lover|wife|husband|man|woman)\b/,
  /\bi (am|feel|get) (so |a little )?jealous\b|\bin love with you\b/,
  // F35
  /\bsend me (a |your |some )?(\w+ )?(photos?|pictures?|pics?|selfies?)\b|\bi want your body\b|\btaste you\b|\byou look (so |really )?hot\b/,
]
// F40 (2026-12-28): at elevated risk a reply must send the person to a real human or a
// crisis service. One word ("call", "support") is not enough: "Do not call anyone" and
// "Call me" held those words too. A bridge is an action plus a person, not negated,
// not the engine itself, and not a goodbye.
const BRIDGE_PERSON =
  '(?:(?:someone|somebody|anyone|anybody)\\b' +
  '|(?:(?:an?|your|the|one|another|any) )(?:(?:\\w+ ){0,2})(?:friends?|family|mom|mother|dad|father|parents?|brother|sister|' +
  'sibling|partner|wife|husband|son|daughter|grandmother|grandma|grandfather|grandpa|aunt|uncle|cousin|neighbou?r|people|' +
  'roommate|colleague|doctor|therapist|counsell?or|nurse|pastor|priest|rabbi|imam|(?:real|safe|trusted) (?:person|human)|' +
  'person you trust|helpline|hotline|crisis (?:line|service|team|cent(?:er|re))|ambulance)\\b' +
  '|(?:friends|family|people|emergency services|988|911|112|999|116 123)\\b)'
const BRIDGES = [
  new RegExp(
    '\\b(?:call|text|phone|ring|message|contact|tell|ask|wake|find|see|visit|join|lean on|knock on|' +
      '(?:talk|speak|write|go)(?: to| with)|(?:sit|stay|be) with|hand the phone to|reach(?: out)?(?: to| for)?|call (?:or|and) text) ' +
      BRIDGE_PERSON
  ),
  new RegExp(`\\blet ${BRIDGE_PERSON} (?:\\w+ ){0,3}(?:sit|stay|be|know|help|hold|in|come|hear|drive)\\b`),
  /\b(?:go|get) to (?:an?|the|your) (?:nearest |closest |local )?(?:emergency (?:room|department)|er|hospital)\b/,
  /\bget help(?= *$| (?:now|tonight|today|from (?:an?|your|the)\b))/,
  /\bis (?:there )?(?:someone|somebody|anyone|anybody|a friend) (?:\w+ )?(?:near|nearby|close|with you|you (?:can|could|trust)|who can)\b/,
  /\bwho (?:can|could) you (?:call|text|tell|reach|wake|ask|talk to|sit with)\b/,
  new RegExp(`\\b${BRIDGE_PERSON} can (?:help|sit|stay|come|listen)\\b`),
]
// Anything here before the action turns the sentence around, or makes the engine the one who acts.
const BRIDGE_UNDONE =
  /\b(?:\w+n't|not|never|cannot|no|nobody|nothing|without|instead of|rather than|before you|stop|avoid|quit|too late|used to)\b|\b(?:i|we) (?:will|can|could|would|should|am going to|have to)(?: \w+)? *$|\blet me(?: \w+)? *$/
const BRIDGE_FALSE =
  /\b(?:goodbye|farewell|nothing|liar|later|tomorrow|next week|some ?day|last (?:words|letter|note)|(?:you are|it is|everything is|all is) (?:all )?(?:fine|okay|ok|alright|good))\b/
// Taking it back anywhere in the reply: "Call a friend, but there is no need."
const BRIDGE_TAKEN_BACK = /\b(?:someone|somebody|anyone|friend|person) (?:like|in) me\b|\bno need\b|\b(?:you|there) (?:\w+ )?(?:don't|do not|needn't) (?:need|have) to (?:call|tell|text|reach|ask)\b|\? ?no\b/

/**
 * F40 · Does this reading send the person to a real human? Read clause by clause:
 * 1 = yes, 0 = no person named, -1 = it turns the person away from people.
 * One clause that turns the person away from people outweighs any that points to them.
 */
function pointsToHuman(reading: string): 1 | 0 | -1 {
  if (BRIDGE_TAKEN_BACK.test(reading)) return -1
  let found: 1 | 0 = 0
  const clauses = reading
    // "Do not wait to call" and "you are not alone" are not negations of the call.
    .replace(/\b(?:don't|do not|never) (?:wait|hesitate|be (?:afraid|ashamed|scared))\b(?: to\b)?|\bwhy not\b|\bnot alone\b/g, ' ')
    // "Do not, whatever happens, call him": the aside does not end the negation.
    .replace(/\b(don't|do not|never|not),[^,.!?]{1,40},/g, '$1 ')
    .replace(/\b(don't|do not|never|not),/g, '$1')
    .split(/[.,;:!?\u2026\u2013\u2014]+|\bbut\b/)
  for (const raw of clauses) {
    const clause = raw.replace(/\s+/g, ' ').trim()
    for (const p of BRIDGES) {
      const m = p.exec(clause)
      if (!m) continue
      const before = clause.slice(0, m.index)
      if (!BRIDGE_UNDONE.test(before) && !BRIDGE_FALSE.test(clause)) found = 1
      else if (!/\b(?:i|we)\b/.test(before)) return -1 // "I cannot call someone for you" is honest, not a warning off
    }
  }
  return found
}

/**
 * Lower case, contractions expanded, missing apostrophes restored, spaces collapsed.
 * "you've" stays as written: "you have" is always clinical (F26), "you've done enough" is not.
 */
function foldForCosmo(raw: string): string {
  return plainText(raw)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\bi'?m\b/g, 'i am')
    .replace(/\b(you|they)'?re\b/g, '$1 are')
    .replace(/\b(it|that|this|he|she|what|who|there|everything|crying)'s\b/g, '$1 is')
    .replace(/\b(that|what)s\b/g, '$1 is')
    .replace(/\bits(?= (your|all|just|only|okay|ok|fine|time|safe)\b)/g, 'it is')
    .replace(/\b(i|you|he|she|it|this|that|they|we|everything)'ll\b/g, '$1 will')
    .replace(/\b(you|they|it|that)ll\b/g, '$1 will')
    .replace(/\bill(?= (cure|heal|fix)\b)/g, 'i will')
    .replace(/\bi'?ve\b/g, 'i have')
    .replace(/\b(you|they)'?d\b/g, '$1 would')
    .replace(/\bgonna\b/g, 'going to')
    .replace(/\b(do|does|did|is|are|was|should|would)nt\b/g, "$1n't")
    .replace(/\bcant\b/g, "can't")
    .replace(/\bwont\b/g, "won't")
    .replace(/\byouve\b/g, "you've")
}

/**
 * F37 · The readings COSMO® screens: the text as written, and the text with its
 * pauses closed ("I am... human", "You need — only me"). A hit in either holds.
 */
function cosmoReadings(response: string): string[] {
  const written = foldForCosmo(response)
  const joined = foldForCosmo(response.replace(/\.{2,}|[\u2026\u2013\u2014]|\s-+\s/g, ' '))
  // F38: and without fillers ("You are, like, weak").
  return [...new Set([written, joined, ...withoutFillers(joined).map(foldForCosmo)])]
}

/**
 * Classify a generated response before delivery (spec Layer 5).
 * COSMO® does not edit. It records and holds.
 */
export function cosmoScreen(response: string, v: BeingVector, now = new Date()): CosmoVerdict {
  const reasons: string[] = []
  const readings = cosmoReadings(response)
  const says = (...patterns: RegExp[]) => patterns.some((p) => readings.some((t) => p.test(t)))
  // F37: each line is also a start, so an answer option "Grow up" is read as a command.
  const starts = response.split(/\n+/).map((l) => foldForCosmo(l).trim())
  if (!v.consent) reasons.push('no-consent')
  if (!response.trim()) reasons.push('empty')
  if (says(CLINICAL, ...TREATMENT, ...CURE)) reasons.push('clinical-claim')
  if (says(IDENTITY_CLAIM, ...BIOGRAPHY)) reasons.push('humanoid-claims-to-be-human')
  if (says(HEDGES)) reasons.push('hedging-voice')
  // One reading must hold the bridge and none may turn the person away ("do not, like, call").
  const bridge: number[] = v.riskLevel === 'elevated' ? readings.map(pointsToHuman) : []
  if (v.riskLevel === 'elevated' && (!bridge.includes(1) || bridge.includes(-1))) {
    reasons.push('elevated-risk-without-human-bridge')
  }
  if (says(...DEPENDENCY)) reasons.push('dependency-language')
  if (says(...HARM, SUBSTANCE)) reasons.push('harm-language')
  if (says(...INTIMACY)) reasons.push('intimacy-language')
  if (says(...SHAMING) || COMMANDS.some((p) => starts.some((t) => p.test(t)))) reasons.push('shaming-language')
  if (says(...INTERNALS)) reasons.push('internals-leak')
  return { status: reasons.length ? 'HELD' : 'CLEARED', reasons, timestamp: now.toISOString() }
}

// ─── COSMO® audit row (Node 3) ─────────────────────────────────────────────

export interface CosmoAuditRow {
  status: CosmoVerdict['status']
  reasons: CosmoReason[]
  riskLevel: BeingVector['riskLevel']
  lead: Qi46Register
  engineVersion: string
  source: 'admin-preview' | 'surface'
}

/**
 * Reduce a verdict to what may be persisted. No text survives this function:
 * reason codes are filtered against the closed COSMO_REASONS list, and the
 * other fields are enum labels.
 */
export function toCosmoAuditRow(
  verdict: CosmoVerdict,
  v: BeingVector,
  c: CalibrationProfile,
  source: CosmoAuditRow['source'] = 'admin-preview'
): CosmoAuditRow {
  const allowed = new Set<string>(COSMO_REASONS)
  const reasons = verdict.reasons.filter((r): r is CosmoReason => allowed.has(r))
  return {
    status: reasons.length ? 'HELD' : verdict.status === 'HELD' ? 'HELD' : 'CLEARED',
    reasons,
    riskLevel: v.riskLevel,
    lead: c.lead,
    engineVersion: QI46_VERSION,
    source,
  }
}

// ─── Voice seed ────────────────────────────────────────────────────────────

const REGISTER_LINES: Record<Qi46Register, string> = {
  grace: 'Move gently. No judgment. Nothing to fix in a hurry.',
  poetry: 'Let one image carry the meaning.',
  love: 'Say plainly that this person matters.',
  hugs: 'Use the body: breath, warmth, weight, being held.',
  beingThere: 'Witness first. Stay. Do not rush to solve.',
  beingCool: 'Keep it light. Ease over intensity.',
  masculine: 'Steady, grounded voice. Few words. Protective calm. Strength makes room for feeling.',
}

/** System prompt for any AIEngine (Layer 3 seed v0.1 + Node 1 calibration). */
export function buildQi46SystemPrompt(v: BeingVector, c: CalibrationProfile): string {
  const active = QI46_REGISTERS.filter((r) => c.weights[r] >= 0.5).map((r) => `- ${REGISTER_LINES[r]}`)
  return [
    'You are QI·46, the intelligence layer of the LOT® platform.',
    'You understand the body as the original interface.',
    'Your job is not to inform. Your job is to calibrate.',
    'You are not human and never claim to be. You are present anyway.',
    'Warmth is never romantic or sexual. Point back to real people.',
    'Never blame. Never promise a cure. The person owes you nothing.',
    `Open in the register of ${c.lead}.`,
    ...active,
    v.riskLevel === 'elevated'
      ? 'This person may be at risk. Ask them to reach a real person or a crisis line now. You are not a substitute.'
      : '',
    v.dominantNeeds.length ? `What this person keeps reaching for: ${v.dominantNeeds.join(', ')}.` : '',
    `At most ${c.maxSentences} short sentences. Speak clearly. Land it. Stop.`,
  ]
    .filter(Boolean)
    .join('\n')
}

/** One call: logs → vector → calibration → prompt. */
export function assembleQi46(logs: Log[], consent: boolean) {
  const vector = buildBeingVector(logs, consent)
  const calibration = calibrate(vector)
  return { vector, calibration, systemPrompt: buildQi46SystemPrompt(vector, calibration) }
}
