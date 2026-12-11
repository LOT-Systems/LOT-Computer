/**
 * LOT SYSTEMS CORPORATION — BASIC (RATION) ENVELOPE CHECK
 * Usage: npx tsx scripts/ration/envelope-check.ts
 * Exits non-zero on envelope breach or a register that is not 23 items.
 */
import { RATION_MANIFEST, pad2 } from '../../src/shared/constants/ration'
import { cycleEnvelope, envelopeStatusLine, ENVELOPE } from '../../src/server/utils/ration-envelope'

// LOT-FM-001 §2.3 printed load check (audited against the §2.1 cadence register).
// Month 10 as printed: "001 003 004 005 013 014 023 + 002,007,008 backfill".
const SPEC_23: Record<number, string> = {
  1: '001 002 004 005 007 008 012 017 022 023',
  2: '001 003 006 007 009 011 014 016 023',
  3: '001 002 005 007 008 010 015 023',
  4: '001 003 004 007 009 013 016 023',
  5: '001 002 005 006 007 008 011 018 023',
  6: '001 003 007 009 014 019 023',
  7: '001 002 004 005 007 008 017 020 023',
  8: '001 003 006 007 009 011 016 023',
  9: '001 002 005 007 008 010 021 023',
  10: '001 002 003 004 005 007 008 013 014 023',
  11: '001 002 005 006 007 008 011 018 023',
  12: '001 007 009 016 022 023',
}

const c = cycleEnvelope()
console.log('MO  ITEMS   GOODS   LANDED  MARGIN  CEIL  DRIFT VS 2.3')
let drift = 0
for (const m of c.months) {
  const spec = new Set(SPEC_23[m.month].split(' '))
  const got = new Set(m.codes)
  const add = [...got].filter((x) => !spec.has(x))
  const miss = [...spec].filter((x) => !got.has(x))
  if (add.length || miss.length) drift++
  const driftStr = [add.length ? 'REG+' + add.join(',') : '', miss.length ? 'SPEC+' + miss.join(',') : '']
    .filter(Boolean)
    .join(' ')
  console.log(
    [
      pad2(m.month),
      String(m.codes.length).padStart(5),
      ('$' + m.goodsUsd.toFixed(2)).padStart(7),
      ('$' + m.landedUsd.toFixed(2)).padStart(8),
      (Math.round(m.margin * 100) + '%').padStart(7),
      m.withinCeiling ? 'OK  ' : 'FAIL',
      driftStr || 'NONE',
    ].join('  ')
  )
}
console.log('--')
console.log(`REGISTER: ${RATION_MANIFEST.length} ITEMS | CADENCE DRIFT MONTHS: ${drift}`)
console.log(envelopeStatusLine())
const fail = !c.ok || RATION_MANIFEST.length !== 23 || c.worst.landedUsd > ENVELOPE.landedCeilingUsd
process.exit(fail ? 1 : 0)
