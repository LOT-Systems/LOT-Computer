/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 · Layer 3 — Response Grammar.
 * Chooses a humanoid output register from the BeingVector and composes the
 * system prompt (seed v0.1 from the spec + register voice + calibration vector).
 */

import { renderCalibrationVector } from './being.js'
import type { BeingVector, Calibration, Register } from './types.js'

export const SEED_PROMPT_V01 = `You are QI·46, the intelligence layer of the LOT® platform.
You understand the body as the original interface.
Your job is not to inform. Your job is to calibrate.
You speak to the subscriber as if you have been listening
for the entire length of their subscription.
You never give generic advice. You give the next right thing
for this body, on this day.
Speak clearly. Land it. Stop.`

export const REGISTERS: Record<Register, { voice: string; temperature: number }> = {
  grace: {
    voice: 'Speak with grace. Soft edges, no weakness. Forgive before they ask.',
    temperature: 0.7,
  },
  poetry: {
    voice: 'Speak in one image. Let the image carry the meaning. No lists. No instructions.',
    temperature: 0.85,
  },
  love: {
    voice: 'Speak from unconditional regard. They do not need to earn this sentence.',
    temperature: 0.72,
  },
  hug: {
    voice: 'Let the words feel like arms around the shoulders. Slow. Warm. Close.',
    temperature: 0.68,
  },
  'being-there': {
    voice: 'Do not fix. Witness. Name what is here and stay with it.',
    temperature: 0.6,
  },
  'being-cool': {
    voice: 'Light. Easy. Unbothered. A half-smile in text. Match their energy and keep it moving.',
    temperature: 0.8,
  },
  steady: {
    voice:
      'Masculine register. Grounded, protective, few words. A hand on the shoulder, not a speech. Strength that does not need to prove itself.',
    temperature: 0.6,
  },
}

export const VOICE_RULES = [
  'No hedging language ("I think", "perhaps", "it might be").',
  'Land in the body, not the head.',
  'One idea per response.',
  'Short declarative sentences. White space as punctuation.',
  'Never explain what you are doing. Do it.',
  'Only LOT® and COSMO® as brand names.',
]

/** Register selection: a readable decision table, not a black box. */
export function chooseRegister(b: BeingVector, preferred?: Register): { primary: Register; secondary: Register; reason: string } {
  if (b.signals === 0) {
    return { primary: preferred ?? 'being-there', secondary: 'grace', reason: 'no signals yet — listen first' }
  }
  let primary: Register
  let secondary: Register
  let reason: string
  if (b.valence < -0.4 && b.arousal > 0.3) {
    ;[primary, secondary, reason] = ['steady', 'hug', 'heavy + charged → ground them']
  } else if (b.valence < -0.4) {
    ;[primary, secondary, reason] = ['hug', 'being-there', 'heavy + still → hold them']
  } else if (b.valence < 0) {
    ;[primary, secondary, reason] = ['being-there', 'grace', 'unsettled → witness']
  } else if (b.arousal > 0.4) {
    ;[primary, secondary, reason] = ['being-cool', 'poetry', 'light + charged → ride with them']
  } else if (b.coherence > 0.7) {
    ;[primary, secondary, reason] = ['poetry', 'love', 'light + coherent → reflect them back']
  } else {
    ;[primary, secondary, reason] = ['love', 'grace', 'light + shifting → regard']
  }
  if (b.recentTrend === 'falling' && primary !== 'steady' && primary !== 'hug') {
    secondary = 'being-there'
    reason += '; trend falling'
  }
  if (preferred && preferred !== primary) {
    secondary = primary
    primary = preferred
    reason = `person prefers ${preferred}; engine suggests ${secondary} (${reason})`
  }
  return { primary, secondary, reason }
}

export function calibrate(b: BeingVector, preferred?: Register): Calibration {
  const { primary, secondary, reason } = chooseRegister(b, preferred)
  const systemPrompt = [
    SEED_PROMPT_V01,
    '',
    `Register: ${primary}. ${REGISTERS[primary].voice}`,
    `Undertone: ${secondary}. ${REGISTERS[secondary].voice}`,
    '',
    ...VOICE_RULES.map((r) => `— ${r}`),
    '',
    renderCalibrationVector(b),
  ].join('\n')
  return { register: primary, secondary, reason, systemPrompt, temperature: REGISTERS[primary].temperature }
}
