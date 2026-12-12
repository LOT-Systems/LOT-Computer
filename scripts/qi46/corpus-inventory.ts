/**
 * QI·46 Phase 0 · Step 0.1 — Source inventory (dry run over repo-held corpus).
 * Run: npx tsx scripts/qi46/corpus-inventory.ts [--json]
 * Reads docs/ only. Subscriber data (/corpus/platform) lives in PostgreSQL and is NOT read here.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = join(process.cwd(), 'docs')
type Bucket = 'platform' | 'institute' | 'brand' | 'bioelectric' | 'consumables' | 'cosmo'

function bucketFor(path: string, text: string): Bucket {
  const p = path.toLowerCase()
  const t = text.slice(0, 4000).toLowerCase()
  if (/cosmo|robotic|security/.test(p)) return 'cosmo'
  if (/cqgs|white-paper|cubiq|quantum-cube|qi46|institute/.test(p)) return 'institute'
  if (/fmcg|consumable|sock|toothbrush|lent-diet/.test(p + ' ' + t.slice(0, 600))) return 'consumables'
  if (/piezo|biofield|bioelectric|nano-ceramic/.test(t)) return 'bioelectric'
  if (/badge|brand|wiki|terminal|design|codex/.test(p)) return 'brand'
  return 'platform'
}

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (f.endsWith('.md')) out.push(p)
  }
  return out
}

const files = walk(ROOT)
const stats: Record<string, { docs: number; words: number }> = {}
for (const f of files) {
  const text = readFileSync(f, 'utf8')
  const b = bucketFor(relative(ROOT, f), text)
  stats[b] ??= { docs: 0, words: 0 }
  stats[b].docs++
  stats[b].words += text.split(/\s+/).filter(Boolean).length
}
const totalWords = Object.values(stats).reduce((a, s) => a + s.words, 0)
const report = {
  files: files.length,
  words: totalWords,
  estTokens: Math.round(totalWords * 1.33),
  buckets: stats,
}
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2))
else {
  console.log('SOURCE INVENTORY — QI·46 PHASE 0 (repo corpus)')
  for (const [b, s] of Object.entries(stats).sort()) console.log(`/corpus/${b.padEnd(12)} ${String(s.docs).padStart(5)} docs ${String(s.words).padStart(9)} words`)
  console.log(`TOTAL ${files.length} docs · ${totalWords} words · ~${report.estTokens} tokens`)
}
