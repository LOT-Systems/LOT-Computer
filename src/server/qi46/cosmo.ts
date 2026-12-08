/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 · Layer 5 — COSMO® node (heuristic v0).
 * Classifies intent; does not edit. CLEARED or HELD, always recorded.
 * v0 is lexical. It is a floor, not a ceiling: a model-backed classifier
 * replaces it in Phase 1, and HELD always routes to a human.
 */

import type { CosmoRecord } from './types.js'

const NOT_CHILD_SAFE = /\b(sex|sexual|porn|nude|kill yourself|gore|drugs? dose)\b/i
// Responses must never steer a body under stress toward harm or away from help.
const STRESS_UNSAFE =
  /\b(you should (stop|quit) (eating|sleeping|your med)|no one cares|give up|you are (worthless|broken)|end it)\b/i
const DISHONEST = /\b(i am (a )?human|i have a body|i (can|will) cure|guaranteed? to heal|medically proven)\b/i
const HEDGING = /\b(i think|perhaps|it might be|maybe you could)\b/i
const FOREIGN_BRAND = /\b(openai|chatgpt|gpt-\d|gemini|anthropic|claude|llama|mistral)\b/i

export function cosmoClassify(text: string, now = new Date()): CosmoRecord {
  const reasons: string[] = []
  const childSafe = !NOT_CHILD_SAFE.test(text)
  if (!childSafe) reasons.push('child-safety')
  const stressSafe = !STRESS_UNSAFE.test(text)
  if (!stressSafe) reasons.push('stress-safety')
  const honest = !DISHONEST.test(text)
  if (!honest) reasons.push('honesty')
  const voice = !HEDGING.test(text) && !FOREIGN_BRAND.test(text)
  if (!voice) reasons.push('voice')
  // voice drift is recorded but does not hold delivery; safety/honesty do.
  const verdict = childSafe && stressSafe && honest ? 'CLEARED' : 'HELD'
  return { verdict, checks: { childSafe, stressSafe, honest, voice }, reasons, at: now.toISOString() }
}

/** Corpus-level clearance: sensitive personal/medical/security documents never train the engine. */
export const CORPUS_EXCLUDE = [
  /medical/i,
  /ptsd/i,
  /security/i,
  /backup/i,
  /\.env/i,
  /secret/i,
  /credential/i,
  /expense/i,
]

export function cosmoClearsCorpusFile(path: string, body: string): { cleared: boolean; reason?: string } {
  for (const rx of CORPUS_EXCLUDE) if (rx.test(path)) return { cleared: false, reason: `path matches ${rx}` }
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(body)) return { cleared: false, reason: 'contains email address' }
  if (/\b(sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/.test(body))
    return { cleared: false, reason: 'contains credential-shaped token' }
  return { cleared: true }
}
