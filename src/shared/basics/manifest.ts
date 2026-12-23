/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * LOT-FM-001 / BASIC RATION MODULE
 * SECTION 1 — RATION MANIFEST + DOCTRINE (public data: nomenclature + cadence; COGS withheld)
 */

export type RationClass = 'CONSUMABLE' | 'DURABLE' | 'BRAND'
export const RATION_CLASSES: readonly RationClass[] = ['CONSUMABLE', 'DURABLE', 'BRAND']

export type RationItem = {
  /** Item number, "001".."023" (LOT-FM-001 §2.1) */
  line: string
  nomenclature: string
  /** Issue quantity per drop */
  spec: string
  /** §2.2 class */
  cls: RationClass
  /** §2.1 ISSUE CADENCE, verbatim */
  cadence: string
  /** Service months (1..12) in which the line ships. The 12-month cycle repeats. */
  months: readonly number[]
  /** "ONLY" lines: issued in the first 12-month cycle, never repeated (durable, §2.2). */
  once?: true
}

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const
const ODD = [1, 3, 5, 7, 9, 11] as const
const EVEN = [2, 4, 6, 8, 10, 12] as const

// LOT-FM-001 REV A §2.1 ITEM REGISTER — 23 lines. Canon. Do not edit without a manual revision.
// The register (§2.1) governs; the §2.3 load-check table is an estimate and is not encoded.
export const RATION_MANIFEST: readonly RationItem[] = [
  { line: '001', nomenclature: 'SOCK, COTTON, CREW',           spec: '2 PR', cls: 'CONSUMABLE', cadence: 'MONTHLY',          months: ALL },
  { line: '002', nomenclature: 'BRIEF, COTTON',                spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11',  months: ODD },
  { line: '003', nomenclature: 'SHIRT, TEE, COTTON, BLACK',    spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 2,6,10',        months: [2, 6, 10] },
  { line: '004', nomenclature: 'BRUSH, TOOTH',                 spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 1,4,7,10',      months: [1, 4, 7, 10] },
  { line: '005', nomenclature: 'PASTE, TOOTH, TUBE',           spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11',  months: ODD },
  { line: '006', nomenclature: 'FLOSS, DENTAL',                spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 2,5,8,11',      months: [2, 5, 8, 11] },
  { line: '007', nomenclature: 'SOAP, BAR',                    spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MONTHLY',          months: ALL },
  { line: '008', nomenclature: 'DEODORANT, STICK',             spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11',  months: ODD },
  { line: '009', nomenclature: 'PAD, COTTON, PACK',            spec: '1 PK', cls: 'CONSUMABLE', cadence: 'MO 2,4,6,8,10,12', months: EVEN },
  { line: '010', nomenclature: 'SWAB, COTTON, BOX',            spec: '1 BX', cls: 'CONSUMABLE', cadence: 'MO 3,9',           months: [3, 9] },
  { line: '011', nomenclature: 'BLADE, RAZOR, HEAD',           spec: '4 PK', cls: 'CONSUMABLE', cadence: 'MO 2,5,8,11',      months: [2, 5, 8, 11] },
  { line: '012', nomenclature: 'HANDLE, RAZOR',                spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 1 ONLY',        months: [1] , once: true },
  { line: '013', nomenclature: 'SOAP, SHAVE',                  spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 4,10',          months: [4, 10] },
  { line: '014', nomenclature: 'BAR, SHAMPOO',                 spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 2,6,10',        months: [2, 6, 10] },
  { line: '015', nomenclature: 'CLIPPER, NAIL',                spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 3 ONLY',        months: [3] , once: true },
  { line: '016', nomenclature: 'HANDKERCHIEF, COTTON, BLACK',  spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 4,8,12',        months: [4, 8, 12] },
  { line: '017', nomenclature: 'BALM, LIP',                    spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 1,7',           months: [1, 7] },
  { line: '018', nomenclature: 'CREAM, HAND/FACE, TUBE',       spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 5,11',          months: [5, 11] },
  { line: '019', nomenclature: 'STICK, SUN, SPF',              spec: '1 EA', cls: 'CONSUMABLE', cadence: 'MO 6 (SEASONAL)',  months: [6] },
  { line: '020', nomenclature: 'TOWEL, COTTON/MICROFIBER',     spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 7 ONLY',        months: [7] , once: true },
  { line: '021', nomenclature: 'CAP, COTTON / BEANIE',         spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 9 (SEASONAL)',  months: [9] },
  { line: '022', nomenclature: 'BAG, COTTON, REUSABLE',        spec: '1 EA', cls: 'DURABLE',    cadence: 'MO 1,12',          months: [1, 12] },
  { line: '023', nomenclature: 'CARD, MANIFEST, PRINTED',      spec: '1 EA', cls: 'BRAND',      cadence: 'MONTHLY',          months: ALL },
]

export const DOCTRINE_LINES = [
  'LOT ISSUES. IT DOES NOT SELL. THE SUBSCRIBER IS ON STRENGTH.',
  'DAILY-ROUTINE CONSUMABLES LEAVE YOUR COGNITIVE LOAD. THE SYSTEM DECIDES.',
  '23 ITEMS. MONOCHROME. UNBRANDED AT ITEM LEVEL. LABELED AS EQUIPMENT.',
  'ISSUED ON A FIXED CADENCE. RETURN WHEN SPENT.',
  'ELIMINATE ONE DISTRACTION.',
]

export const PRICE_LINE = 'BASIC — USD 100.00 / MONTH. ADDITIVE TO USERSHIP (AI).'

// §5.3 TERMS: ISSUE, RETURN-WHEN-SPENT, ON-STRENGTH STATUS.
export const TERMS_LINES = [
  'ISSUE: ONE RATION PER MONTH ON THE REGISTER CADENCE. NEXT ISSUE ADVANCES MONTHLY.',
  'RETURN WHEN SPENT.',
  'ON STRENGTH: CARRIED ON THE ROSTER AND SUPPLIED. STAND DOWN AT ANY TIME. AI PLAN RETAINED.',
]
export const MANUAL_REF = 'LOT-FM-001 REV A'
export const RATION_COUNT = 23
export const SCHEDULE_HORIZON = 12

/** Service month (1..12) of ration issue `n` (1-based). The 12-month cycle repeats. */
export const serviceMonth = (n: number): number => ((n - 1) % SCHEDULE_HORIZON) + 1

/** Is this line issued in ration issue `n` (1-based)? */
export const isIssued = (item: RationItem, n: number): boolean =>
  n >= 1 && (!item.once || n <= SCHEDULE_HORIZON) && item.months.includes(serviceMonth(n))

/**
 * Month-by-month load engine: the lines that ship in issue `n`.
 * `onceIssued`: ONLY lines this operator already holds from earlier service. Never issued twice.
 */
export const issueLoad = (n: number, onceIssued: readonly string[] = []): RationItem[] =>
  RATION_MANIFEST.filter((i) => isIssued(i, n) && !(i.once && onceIssued.includes(i.line)))

/** Back-compat label used by the ledger + RFQ: the §2.1 cadence string. */
export const cadenceLabel = (item: RationItem): string => item.cadence
