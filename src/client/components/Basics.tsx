/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 — BASIC (RATION) — OPEN TAB
 *
 * Month 1 surface: read-only ledger. Doctrine, price line, 23-item manifest
 * (nomenclature + cadence; COGS withheld), status line.
 *
 * House style: Liberation Mono Bold, ground/ink tokens only, inversion-only
 * hierarchy, 2px rules, square corners, fixed character grid. No icons.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { cn } from '#client/utils'
import { UserTag } from '#shared/types'
import {
  BASICS_CLASS_NAMES,
  BASICS_DOCTRINE,
  BASICS_DOCTRINE_REF,
  BASICS_MANIFEST,
  BASICS_MODULE,
  BASICS_PRICE_USD,
  BASICS_STRENGTH_LABEL,
  BasicsClass,
  BasicsStrength,
  formatCadence,
  loadForMonth,
} from '#shared/constants/basics'

const MONO: React.CSSProperties = {
  fontFamily: "'Liberation Mono', 'LiberationMono-Bold', 'Courier New', Courier, monospace",
  fontWeight: 700,
  letterSpacing: 0,
}

/** Inverted bar — the only hierarchy device. */
const Bar: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('bg-acc text-bac px-8 break-words', className)}>
    {children}
  </div>
)

const Rule = () => <div className="border-t-2 border-acc" />

/** IBM 3270-style status line. Fixed fields, pipe-separated, inverted. */
export const BasicsStatusLine: React.FC<{ fields: Array<[string, string]> }> = ({ fields }) => (
  <Bar className="flex flex-wrap gap-x-16">
    {fields.map(([k, v]) => (
      <span key={k}>
        {k} {v}
      </span>
    ))}
  </Bar>
)

const CLASS_ORDER: BasicsClass[] = ['I', 'II', 'III', 'IV', 'V']

export const Basics: React.FC<{ publicView?: boolean }> = ({ publicView = false }) => {
  const me = useStore(stores.me)
  const isLoggedIn = !!me && !publicView

  // Month 1: no roster yet. Members read as USERSHIP/AI (or OFF STRENGTH for
  // free accounts); strangers read as PUBLIC. Month 2 replaces this with the
  // server-held strength state.
  const hasUsership = !!me?.tags?.some((t) => t.toLowerCase() === UserTag.Usership.toLowerCase())
  const strength: BasicsStrength | null = isLoggedIn && hasUsership ? 'USERSHIP_AI' : null
  const strengthLabel = !isLoggedIn ? 'PUBLIC' : strength ? BASICS_STRENGTH_LABEL[strength] : 'OFF STRENGTH'

  const firstLoad = React.useMemo(() => loadForMonth(0), [])

  return (
    <div style={MONO} className="flex flex-col gap-y-24 uppercase max-w-[80ch] min-w-0" data-lot-basics="open-tab">
      <div className="flex flex-col">
        <Bar>{`${BASICS_DOCTRINE_REF} / MODULE: ${BASICS_MODULE} (RATION)`}</Bar>
        <div className="border-2 border-t-0 border-acc px-8 py-8 flex flex-col">
          <span>CIVILIAN RATION. ISSUED MONTHLY.</span>
          <span>{`USD ${BASICS_PRICE_USD}/MO. ADDITIVE TO USERSHIP (AI).`}</span>
          <span>23 ITEMS. FIXED CADENCE. ONE BOX.</span>
        </div>
      </div>

      <div className="flex flex-col">
        <Bar>DOCTRINE</Bar>
        <ol className="border-2 border-t-0 border-acc px-8 py-8 flex flex-col">
          {BASICS_DOCTRINE.map((line, i) => (
            <li key={i} className="grid grid-cols-[4ch_1fr]">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col">
        <Bar>{`MANIFEST / ${BASICS_MANIFEST.length} LINES / COGS WITHHELD`}</Bar>
        <div className="border-2 border-t-0 border-acc">
          <div>
            <div className="grid grid-cols-[3ch_minmax(0,1fr)_6ch_10ch] tablet:grid-cols-[4ch_9ch_minmax(0,1fr)_7ch_12ch] gap-x-4 tablet:gap-x-8 px-8 border-b-2 border-acc">
              <span>NO</span>
              <span className="hidden tablet:block">CODE</span>
              <span>NOMENCLATURE</span>
              <span>U/I</span>
              <span>CADENCE</span>
            </div>
            {CLASS_ORDER.map((cls) => (
              <React.Fragment key={cls}>
                <div className="px-8 border-b-2 border-acc opacity-60">{`CLASS ${cls} — ${BASICS_CLASS_NAMES[cls]}`}</div>
                {BASICS_MANIFEST.filter((i) => i.cls === cls).map((item) => (
                  <div
                    key={item.no}
                    className="grid grid-cols-[3ch_minmax(0,1fr)_6ch_10ch] tablet:grid-cols-[4ch_9ch_minmax(0,1fr)_7ch_12ch] gap-x-4 tablet:gap-x-8 px-8 hover:bg-acc hover:text-bac"
                  >
                    <span>{item.no}</span>
                    <span className="hidden tablet:block">{item.code}</span>
                    <span>{item.nomenclature}</span>
                    <span>{item.ui}</span>
                    <span>{formatCadence(item.cadence)}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <Bar>{`FIRST ISSUE / ${firstLoad.length} ITEMS`}</Bar>
        <div className="border-2 border-t-0 border-acc px-8 py-8">
          {firstLoad.map((i) => i.no).join(' · ')}
        </div>
      </div>

      <div className="flex flex-col">
        <Bar>TERMS</Bar>
        <div className="border-2 border-t-0 border-acc px-8 py-8 flex flex-col">
          <span>{`PRICE ........ USD ${BASICS_PRICE_USD}.00 / MONTH`}</span>
          <span>REQUIRES ..... LOT USERSHIP (AI)</span>
          <span>SHIPS ........ DOMESTIC US</span>
          <span>STAND DOWN ... ANY TIME. AI RETAINED.</span>
        </div>
      </div>

      <div className="flex flex-col gap-y-8">
        <button
          type="button"
          disabled
          className="border-2 border-acc px-8 text-left opacity-40 cursor-not-allowed rounded-none w-fit uppercase"
          style={MONO}
          title="Upgrade path opens in Month 2 of the build"
        >
          {'[ UPGRADE → BASIC ]  NOT YET OPEN'}
        </button>
        <Rule />
        <BasicsStatusLine
          fields={[
            ['REF', BASICS_DOCTRINE_REF],
            ['STATUS', 'READ-ONLY'],
            ['YOU', strengthLabel],
            ['NEXT ISSUE', '—'],
          ]}
        />
      </div>
    </div>
  )
}
