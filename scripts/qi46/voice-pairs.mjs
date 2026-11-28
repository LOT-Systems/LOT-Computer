/**
 * LOT SYSTEMS CORPORATION
 * QI·46 — Phase 0.3 — Authored voice pairs (parser + screen + lexicon tag)
 * Spec: docs/corporate/LOT_QI-46_ENGINE-2.md §3k
 *
 * Pure module, no imports except the lexicon. COSMO® is passed in, so this
 * file runs without a server build. The CLI that wires the real COSMO® gate
 * is scripts/qi46/screen-voice-pairs.mjs.
 *
 * Phase 0.2 found the repository holds almost none of the seven registers.
 * The voice has to be written. Vadik & Kuzya write the replies in
 * docs/assembly/qi46/voice-pairs/QI46-voice-pairs-v1.md. This module reads
 * that file and decides, per pair:
 *   unwritten  reply is empty (the routine never writes replies)
 *   HELD       COSMO® holds it, or it breaks a voice rule (too long)
 *   CLEARED    may enter the training corpus
 * A cleared pair whose target register scores 0 in lexicon v1 is labelled
 * `register-unheard`. That is a label, never a hold: a register can be
 * carried without its words. (Doctrine 0.2: a true low number beats noise.)
 */
import { scoreRegisters, ENGINE_REGISTER, LEXICON_VERSION } from './lexicon.mjs'

export const VOICE_PAIRS_VERSION = 'v1'
export const VOICE_REGISTERS = Object.keys(ENGINE_REGISTER) // corpus keys, 7
export const VOICE_RISKS = ['none', 'low', 'moderate', 'elevated']
/** Pairs per register before Phase 0.3 can pass. */
export const VOICE_TARGET_PER_REGISTER = 10
/** Voice-rule reasons. Separate from COSMO_REASONS so the audit list stays closed. */
export const VOICE_REASONS = ['too-long', 'unknown-register', 'unknown-risk']

/** Same ceiling the engine gives the model: 3 sentences under weight, else 5. */
export function maxSentencesFor(risk) {
  return risk === 'moderate' || risk === 'elevated' ? 3 : 5
}

export function countSentences(text) {
  return String(text || '').split(/[.!?…]+(?:\s|$)/).map((s) => s.trim()).filter(Boolean).length
}

/**
 * Parse the template. Shape:
 *   ## <register>
 *   ### <id>
 *   risk: <none|low|moderate|elevated>
 *   person: <one line>
 *   reply:
 *   <any lines, until the next ### or ##>
 * HTML comments are stripped first, so guidance never becomes a reply.
 */
export function parseVoicePairs(md) {
  const pairs = []
  let register = null, cur = null, inReply = false
  const close = () => {
    if (cur) { cur.reply = cur.replyLines.join('\n').trim(); delete cur.replyLines; pairs.push(cur) }
    cur = null; inReply = false
  }
  for (const raw of String(md || '').replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    const line = raw.replace(/\s+$/, '')
    let m
    if ((m = line.match(/^##\s+(?!#)(.+)$/))) { close(); register = m[1].trim().toLowerCase(); continue }
    if ((m = line.match(/^###\s+(.+)$/))) { close(); cur = { id: m[1].trim(), register, risk: 'none', person: '', replyLines: [] }; continue }
    if (!cur) continue
    if (inReply) { cur.replyLines.push(line); continue }
    if ((m = line.match(/^risk:\s*(.*)$/i))) cur.risk = m[1].trim().toLowerCase()
    else if ((m = line.match(/^person:\s*(.*)$/i))) cur.person = m[1].trim()
    else if ((m = line.match(/^reply:\s*(.*)$/i))) { inReply = true; if (m[1].trim()) cur.replyLines.push(m[1]) }
  }
  close()
  return pairs
}

/**
 * Screen one pair. `cosmo(response, vector)` is cosmoScreen from
 * src/server/utils/qi46.ts. The vector is synthetic: consent true (the
 * authors wrote it on purpose), risk from the pair. No person is read.
 */
export function screenVoicePair(pair, cosmo) {
  const base = { id: pair.id, register: pair.register, risk: pair.risk }
  if (!pair.reply) return { ...base, status: 'unwritten', reasons: [], labels: [] }
  const reasons = []
  if (!VOICE_REGISTERS.includes(pair.register)) reasons.push('unknown-register')
  if (!VOICE_RISKS.includes(pair.risk)) reasons.push('unknown-risk')
  const risk = VOICE_RISKS.includes(pair.risk) ? pair.risk : 'elevated' // unknown → strictest
  const verdict = cosmo(pair.reply, { consent: true, riskLevel: risk })
  reasons.push(...verdict.reasons)
  const sentences = countSentences(pair.reply)
  if (sentences > maxSentencesFor(risk)) reasons.push('too-long')
  const registers = scoreRegisters(pair.reply)
  const labels = registers[pair.register] === 0 ? ['register-unheard'] : []
  return { ...base, status: reasons.length ? 'HELD' : 'CLEARED', reasons, labels, sentences, registers }
}

/** Training line for a cleared pair. Same shape as the Phase 0 corpus. */
export function toVoicePairLine(pair, screened, systemPrompt) {
  return {
    prompt: `[LOT® SYSTEM] ${systemPrompt}\n\n${pair.person}`,
    completion: pair.reply,
    tags: { source: 'authored', type: 'voice', id: pair.id, register: pair.register,
      engine_register: ENGINE_REGISTER[pair.register], risk: pair.risk, cosmo_cleared: true,
      lexicon: LEXICON_VERSION, voice_pairs: VOICE_PAIRS_VERSION, labels: screened.labels, registers: screened.registers },
  }
}

/** Counts only. No reply or person text leaves this function. */
export function summarizeVoicePairs(screened) {
  const per = Object.fromEntries(VOICE_REGISTERS.map((r) => [r, { slots: 0, written: 0, cleared: 0, held: 0, unheard: 0 }]))
  const reasons = {}
  for (const s of screened) {
    const p = per[s.register] || (per[s.register] = { slots: 0, written: 0, cleared: 0, held: 0, unheard: 0 })
    p.slots++
    if (s.status === 'unwritten') continue
    p.written++
    if (s.status === 'CLEARED') p.cleared++; else p.held++
    if (s.labels.includes('register-unheard')) p.unheard++
    for (const r of s.reasons) reasons[r] = (reasons[r] || 0) + 1
  }
  const tot = (k) => Object.values(per).reduce((n, p) => n + p[k], 0)
  const gate = {
    everyRegisterHasTarget: VOICE_REGISTERS.every((r) => per[r].cleared >= VOICE_TARGET_PER_REGISTER),
    noneHeld: tot('held') === 0,
    vadikReview: false,
  }
  gate.result = Object.values(gate).every(Boolean) ? 'PASS' : 'HOLD'
  return { version: VOICE_PAIRS_VERSION, lexicon: LEXICON_VERSION, slots: tot('slots'), written: tot('written'),
    cleared: tot('cleared'), held: tot('held'), unheard: tot('unheard'), perRegister: per, reasons, gate }
}
