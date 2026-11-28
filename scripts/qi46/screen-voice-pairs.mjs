#!/usr/bin/env node
/**
 * LOT SYSTEMS CORPORATION
 * QI·46 — Phase 0.3 — Screen authored voice pairs
 *
 * Usage (after `yarn server:build`):
 *   node scripts/qi46/screen-voice-pairs.mjs [template.md] [outDir]
 * Reads the template only. Never reads PostgreSQL. Never writes replies.
 * Writes <outDir>/qi46-voice-pairs.jsonl (CLEARED pairs only) and prints
 * counts. Default outDir is corpus/qi46 (gitignored).
 */
import fs from 'node:fs'
import path from 'node:path'
import { cosmoScreen } from '../../dist/server/server/utils/qi46.js'
import { parseVoicePairs, screenVoicePair, summarizeVoicePairs, toVoicePairLine } from './voice-pairs.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const SRC = path.resolve(process.argv[2] || path.join(ROOT, 'docs/assembly/qi46/voice-pairs/QI46-voice-pairs-v1.md'))
const OUT = path.resolve(process.argv[3] || path.join(ROOT, 'corpus/qi46'))

const SYSTEM_PROMPT =
  'You are QI·46, the intelligence layer of the LOT® platform. ' +
  'You are not human and never claim to be. You are present anyway. ' +
  'Speak clearly. Land it. Stop.'

const pairs = parseVoicePairs(fs.readFileSync(SRC, 'utf8'))
const screened = pairs.map((p) => screenVoicePair(p, cosmoScreen))
const lines = pairs.flatMap((p, i) => (screened[i].status === 'CLEARED' ? [JSON.stringify(toVoicePairLine(p, screened[i], SYSTEM_PROMPT))] : []))
const summary = { generatedAt: new Date().toISOString(), template: path.relative(ROOT, SRC), ...summarizeVoicePairs(screened),
  heldPairs: screened.filter((s) => s.status === 'HELD').map((s) => ({ id: s.id, reasons: s.reasons })) }

fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'qi46-voice-pairs.jsonl'), lines.length ? lines.join('\n') + '\n' : '')
console.log(JSON.stringify(summary, null, 2))
