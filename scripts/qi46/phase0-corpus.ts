/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 · PHASE 0 — CORPUS ASSEMBLY (spec §IV)
 *
 *   npx tsx scripts/qi46/phase0-corpus.ts [--out corpus/qi46]
 *
 * Walks docs/, COSMO®-screens every file, tags every section per the
 * Step 0.2 schema, writes JSONL (gitignored) + a committed manifest,
 * then runs CHECKPOINT 0 and prints PASS / HOLD.
 * Source scope this session: the repository only. No subscriber data is read.
 */
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { cosmoClearsCorpusFile } from '../../src/server/qi46/cosmo.js'
import { SEED_PROMPT_V01 } from '../../src/server/qi46/grammar.js'
import type { CorpusPair, CorpusSource, CorpusType } from '../../src/server/qi46/types.js'

const ROOT = process.cwd()
const outIdx = process.argv.indexOf('--out')
const OUT = join(ROOT, outIdx > 0 ? process.argv[outIdx + 1] : 'corpus/qi46')

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []
  })
}

function sourceFor(path: string): CorpusSource {
  const p = path.toLowerCase()
  if (/cqgs|cubiq|institute|white-paper|qi46|quantum/.test(p)) return 'institute'
  if (/bioelectric|piezo|biofield/.test(p)) return 'bioelectric'
  if (/fmcg|consumable|sock|toothbrush/.test(p)) return 'consumable'
  if (/cosmo|robotics/.test(p)) return 'cosmo'
  if (/wiki|session_report|assembly|benchmark|lot-sr/.test(p)) return 'platform'
  return 'brand'
}

function typeFor(heading: string, body: string): CorpusType {
  if (/```/.test(body) || /architecture|schema|api|config|infra/i.test(heading)) return 'technical'
  if (/step|phase|how to|manual|protocol|checkpoint/i.test(heading)) return 'instruction'
  if (/thesis|doctrine|story|vision|philosophy/i.test(heading)) return 'philosophy'
  if (/voice|grammar|copy|lexicon|tone/i.test(heading)) return 'voice'
  return 'example'
}

/** Section → (prompt, completion): the heading becomes the question, the body the answer. */
function sections(md: string): { heading: string; body: string }[] {
  const out: { heading: string; body: string }[] = []
  let cur: { heading: string; lines: string[] } | null = null
  for (const line of md.split('\n')) {
    const m = /^#{1,4}\s+(.+)/.exec(line)
    if (m) {
      if (cur) out.push({ heading: cur.heading, body: cur.lines.join('\n').trim() })
      cur = { heading: m[1].trim(), lines: [] }
    } else if (cur) cur.lines.push(line)
  }
  if (cur) out.push({ heading: cur.heading, body: cur.lines.join('\n').trim() })
  return out.filter((s) => s.body.length >= 80 && s.body.length <= 6000)
}

const files = walk(join(ROOT, 'docs'))
const pairs: CorpusPair[] = []
const flagged: { file: string; reason: string }[] = []
const bySource: Record<string, number> = {}
const byType: Record<string, number> = {}
const seen = new Set<string>()
let dupes = 0

for (const f of files) {
  const rel = relative(ROOT, f)
  const body = readFileSync(f, 'utf8')
  const screen = cosmoClearsCorpusFile(rel, body)
  if (!screen.cleared) {
    flagged.push({ file: rel, reason: screen.reason! })
    continue
  }
  const source = sourceFor(rel)
  for (const s of sections(body)) {
    const key = s.heading + '\u0000' + s.body.slice(0, 200)
    if (seen.has(key)) {
      dupes++
      continue
    }
    seen.add(key)
    const type = typeFor(s.heading, s.body)
    pairs.push({
      prompt: `[LOT® SYSTEM] ${SEED_PROMPT_V01}\n\n${s.heading}`,
      completion: s.body,
      tags: { source, type, arc_position: '0-3mo', body_state: 'calibration', cosmo_cleared: true },
      origin: rel,
    })
    bySource[source] = (bySource[source] ?? 0) + 1
    byType[type] = (byType[type] ?? 0) + 1
  }
}

mkdirSync(OUT, { recursive: true })
const jsonl = pairs.map((p) => JSON.stringify(p)).join('\n') + '\n'
writeFileSync(join(OUT, 'corpus.jsonl'), jsonl)

// validate JSONL round-trip
let malformed = 0
for (const line of jsonl.trim().split('\n')) {
  try {
    const o = JSON.parse(line)
    if (!o.prompt || !o.completion || !o.tags) malformed++
  } catch {
    malformed++
  }
}

// deterministic 100-example review sample for Vadik
let seed = 46
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
const sample = [...pairs].sort(() => rnd() - 0.5).slice(0, 100)
writeFileSync(
  join(OUT, 'review-sample.md'),
  '# QI·46 · Phase 0 · Vadik review sample (100)\n\n' +
    sample.map((p, i) => `## ${i + 1}. ${p.origin}\n\n> ${p.prompt.split('\n').pop()}\n\n${p.completion.slice(0, 600)}\n`).join('\n---\n\n')
)

const tokens = Math.round(jsonl.length / 4)
const gate = {
  inventoried: files.length > 0,
  tagged: pairs.every((p) => p.tags && p.tags.source && p.tags.type),
  cosmoCleared: pairs.every((p) => p.tags.cosmo_cleared),
  size: pairs.length > 10_000,
  jsonlValid: malformed === 0,
  vadikReview: false, // human gate — never auto-checked
}
const manifest = {
  engine: 'QI·46',
  phase: 0,
  generatedAt: new Date().toISOString(),
  filesScanned: files.length,
  filesFlagged: flagged.length,
  flagged,
  pairs: pairs.length,
  duplicatesDropped: dupes,
  estTokens: tokens,
  bySource,
  byType,
  malformed,
  gate,
  result: Object.values(gate).every(Boolean) ? 'PASS' : 'HOLD',
}
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(JSON.stringify({ ...manifest, flagged: flagged.length }, null, 2))
