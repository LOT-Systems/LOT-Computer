/**
 * LOT SYSTEMS CORPORATION
 * LOT-FM-001 / BASIC — PRINTED MANIFEST CARD (line 23). Pure text, fixed 48-column grid.
 * Rendered in-app (<pre>) and printed as-is on the card stock. White ground, black ink.
 */
import { issueLoad, MANUAL_REF, RATION_COUNT } from './manifest'
import { SIZED_LINES, addMonth, type BasicRecord, type Roster } from './engine'

export const CARD_COLS = 48
const RULE = '='.repeat(CARD_COLS)
const THIN = '-'.repeat(CARD_COLS)
const pad = (a: string, b: string) =>
  a.length + b.length + 1 > CARD_COLS ? `${a} ${b}` : a + ' '.repeat(CARD_COLS - a.length - b.length) + b

/** Wrap to the grid under a 4-column label. Never truncates: a cut address ships to the wrong door. */
const wrap = (label: string, text: string): string[] => {
  const width = CARD_COLS - 4
  const out: string[] = []
  let line = ''
  for (const word of text.toUpperCase().split(' ')) {
    let w = word
    if (line && line.length + 1 + w.length > width) { out.push(line); line = '' }
    while (w.length > width) { out.push(w.slice(0, width)); w = w.slice(width) }
    line = line ? `${line} ${w}` : w
  }
  if (line) out.push(line)
  return out.map((l, i) => (i ? '    ' : label.padEnd(4)) + l)
}

export type CardInput = {
  issue: number
  due: string
  roster: Roster
  /** Next issue date after this one. Null on the final issue. */
  next: string | null
  /** Roster revision the card was cut from */
  rev?: number
  /** ONLY lines the operator already holds */
  onceIssued?: readonly string[]
}

export const manifestCard = ({ issue, due, roster, next, rev = 1, onceIssued }: CardInput): string => {
  const load = issueLoad(issue, onceIssued)
  const s = roster.shipping
  const held = new Set(roster.holds)
  const packed = load.filter((i) => !held.has(i.line))
  // Sized lines print the size to pack. "SIZE?" means do not pack: size not on roster.
  const spec = (line: string, qty: string) => {
    const k = SIZED_LINES[line]
    return k ? `${qty} ${roster.sizing?.[k] ?? 'SIZE?'}` : qty
  }
  return [
    RULE,
    pad(MANUAL_REF, `ISSUE ${String(issue).padStart(2, '0')}`),
    pad('BASIC RATION — ON STRENGTH', due),
    `ROSTER REV ${String(rev).padStart(2, '0')}`,
    RULE,
    ...wrap('TO', s.name),
    ...[s.line1, s.line2, `${s.city}, ${s.region} ${s.postal}`]
      .filter(Boolean)
      .flatMap((l) => wrap('', l)),
    THIN,
    pad('LINE  NOMENCLATURE', 'SPEC'),
    THIN,
    ...load.map((i) =>
      pad(`${i.line}   ${i.nomenclature}`, held.has(i.line) ? 'HOLD' : spec(i.line, i.spec))
    ),
    THIN,
    pad(`LINES THIS ISSUE ${packed.length}/${RATION_COUNT}`, `NEXT ISSUE ${next ?? 'NONE'}`),
    ...(packed.length < load.length ? ['HOLD: LINE NOT IN THIS BOX.'] : []),
    next ? 'ISSUED. NOT SOLD. YOU ARE ON STRENGTH.' : 'ISSUED. NOT SOLD. FINAL ISSUE.',
    'RETURN WHEN SPENT. ELIMINATE ONE DISTRACTION.',
    RULE,
  ].join('\n')
}

/** Card for the issue that ships next, or null when nothing is scheduled. NEXT ISSUE = due + 1 month. */
export const nextIssueCard = (r: BasicRecord): string | null =>
  r.roster && r.nextIssue
    ? manifestCard({
        issue: r.issuesDispatched + 1, due: r.nextIssue, roster: r.roster, next: r.finalIssue ? null : addMonth(r.nextIssue),
        rev: r.rosterRev, onceIssued: r.onceIssued,
      })
    : null
