/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 — LOT® proprietary AI engine · codename SELFWARE
 *
 *   signals ─▶ extractBeing ─▶ BeingVector ─▶ calibrate ─▶ system prompt + register
 *                                                              │
 *                       any AIEngine (utils/ai-engines.ts) ◀───┘
 *                                │
 *                          cosmoClassify ─▶ CLEARED → deliver · HELD → hold + log
 */

export * from './types.js'
export { extractBeing, renderCalibrationVector, STATE_MAP, arcFromDays } from './being.js'
export { calibrate, chooseRegister, REGISTERS, SEED_PROMPT_V01 } from './grammar.js'
export { cosmoClassify, cosmoClearsCorpusFile } from './cosmo.js'

import { extractBeing } from './being.js'
import { calibrate } from './grammar.js'
import { cosmoClassify } from './cosmo.js'
import type { BeingSignal, CosmoRecord, Register } from './types.js'

export const QI46_VERSION = 'lot-qi-46-v0.1'

/** Minimal engine contract, structurally compatible with AIEngine in utils/ai-engines.ts. */
export interface CompletionEngine {
  generateCompletion(prompt: string, maxTokens?: number): Promise<string>
}

export interface Qi46Response {
  version: string
  register: Register
  reason: string
  text: string | null // null when COSMO® holds
  cosmo: CosmoRecord
}

/** One full QI·46 pass: being → calibration → inference → COSMO®. */
export async function respond(
  engine: CompletionEngine,
  signals: BeingSignal[],
  input: string,
  opts: { memberSince?: Date; preferred?: Register; maxTokens?: number } = {}
): Promise<Qi46Response> {
  const being = extractBeing(signals, opts.memberSince)
  const cal = calibrate(being, opts.preferred)
  const raw = await engine.generateCompletion(`${cal.systemPrompt}\n\n[SESSION INPUT]\n${input}`, opts.maxTokens ?? 1024)
  const cosmo = cosmoClassify(raw)
  return {
    version: QI46_VERSION,
    register: cal.register,
    reason: cal.reason,
    text: cosmo.verdict === 'CLEARED' ? raw.trim() : null,
    cosmo,
  }
}
