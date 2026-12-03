/**
 * LOT-FM-001 · BASIC ENVELOPE CHECK (internal — prints COGS)
 * Run: npx esr ./scripts/basics/envelope-check.ts
 * Exits 1 if the peak issue breaches the USD 40 ceiling or the 60% margin floor.
 */
import { basicEnvelope } from '../../src/server/utils/basics-envelope'
import { basicLoadProfile } from '../../src/shared/constants/basics'

const e = basicEnvelope()
const profile = basicLoadProfile(12)
const pad = (s: string | number, n: number) => String(s).padStart(n)
console.log('LOT-FM-001 / BASIC ENVELOPE')
console.log('ISSUE  LINES  LANDED')
e.issueCosts.forEach((c, i) => console.log(`${pad(i + 1, 5)}  ${pad(profile[i], 5)}  ${pad(c.toFixed(2), 6)}`))
console.log(`PEAK   ${e.peakUsd.toFixed(2)}  MARGIN ${e.peakMarginPct}%`)
console.log(`AVG    ${e.averageUsd.toFixed(2)}  MARGIN ${e.averageMarginPct}%`)
console.log(`CEILING USD ${e.ceilingUsd} — ${e.withinCeiling ? 'HOLDS' : 'BREACHED'}`)
console.log(`MARGIN FLOOR ${e.marginFloorPct}% — ${e.marginHolds ? 'HOLDS' : 'BREACHED'}`)
console.log(`BASIS: ${e.estimateLines} ESTIMATE / ${e.quoteLines} QUOTE`)
if (!e.withinCeiling || !e.marginHolds) process.exit(1)
