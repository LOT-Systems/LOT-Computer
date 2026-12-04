/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * BASICS — LOT-FM-001 · MODULE: BASIC (RATION) · OPEN TAB
 *
 * Month 1 increment: public, read-only ledger. A stranger can read what LOT
 * issues and on what terms. COGS withheld (lives server-side only).
 *
 * House style: monospace bold, theme ground/ink, inversion-only hierarchy,
 * 2px rules, square corners, fixed character grid. No color, no icons.
 */

import * as React from 'react'
import {
  BASICS_MANIFEST,
  BASICS_DOCTRINE,
  BASICS_TERMS,
  BASICS_CADENCE_LABEL,
  BASICS_PRICE_USD,
  type BasicsItem,
} from '#shared/constants/basics'
import { cn } from '#client/utils'

const MONO: React.CSSProperties = {
  fontFamily:
    "'LiberationMono-Bold', 'Liberation Mono', 'Courier New', ui-monospace, monospace",
  fontWeight: 700,
  fontVariantLigatures: 'none',
  letterSpacing: 0,
}

const SECTIONS: BasicsItem['section'][] = [
  'WEAR',
  'HYGIENE',
  'PROTECT',
  'SUSTAIN',
  'FIELD',
]

/** Inverted status line — the only hierarchy device. */
export const StatusLine: React.FC<{ cells: string[]; className?: string }> = ({
  cells,
  className,
}) => (
  <div
    role="status"
    className={cn(
      'bg-acc text-bac px-8 flex flex-wrap gap-x-16 uppercase select-none',
      className
    )}
    style={MONO}
  >
    {cells.map((c, i) => (
      <span key={i} className="whitespace-nowrap">
        {c}
      </span>
    ))}
  </div>
)

const Rule = () => <div className="border-t-2 border-acc" aria-hidden />

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-baseline gap-x-8">
    <span className="bg-acc text-bac px-8">{children}</span>
  </div>
)

const pad = (s: string | number, n: number) => String(s).padStart(n, ' ')

const LedgerRow: React.FC<{ item: BasicsItem; line: number }> = ({
  item,
  line,
}) => (
  <div className="grid grid-cols-[3ch_minmax(0,1fr)_6ch_4ch] phone:grid-cols-[3ch_8ch_minmax(0,1fr)_7ch_5ch] gap-x-[1ch] px-8 whitespace-pre">
    <span className="opacity-40">{pad(line, 2)}</span>
    <span className="opacity-60 hidden phone:inline">{item.sn}</span>
    <span className="whitespace-normal break-words">{item.nomenclature}</span>
    <span className="text-right">
      {item.qty} {item.ui}
    </span>
    <span className="text-right">{BASICS_CADENCE_LABEL[item.cadence]}</span>
  </div>
)

export const Basics: React.FC = () => {
  let line = 0
  const today = new Date()
  const stamp = `${today.getUTCFullYear()}-${String(
    today.getUTCMonth() + 1
  ).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`

  return (
    <div className="flex flex-col gap-y-24 max-w-[720px] min-w-0" style={MONO}>
      <StatusLine
        cells={[
          'LOT-FM-001',
          'BASIC (RATION)',
          `${BASICS_MANIFEST.length} ITEMS`,
          `USD ${BASICS_PRICE_USD}/MO`,
          'STATUS: OPEN TAB',
        ]}
      />

      <section className="flex flex-col gap-y-8" aria-label="Doctrine">
        <Heading>DOCTRINE</Heading>
        <div className="flex flex-col px-8">
          {BASICS_DOCTRINE.map((d, i) => (
            <div key={i} className="grid grid-cols-[3ch_1fr] gap-x-[1ch]">
              <span className="opacity-40">{pad(i + 1, 2)}</span>
              <span>{d}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-y-8" aria-label="Terms">
        <Heading>TERMS OF ISSUE</Heading>
        <div className="flex flex-col px-8">
          {BASICS_TERMS.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8ch_1fr] gap-x-[1ch]">
              <span className="opacity-60">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-y-8" aria-label="Manifest">
        <Heading>MANIFEST</Heading>
        <div className="border-2 border-acc">
          <div className="grid grid-cols-[3ch_minmax(0,1fr)_6ch_4ch] phone:grid-cols-[3ch_8ch_minmax(0,1fr)_7ch_5ch] gap-x-[1ch] px-8 bg-acc text-bac whitespace-pre">
            <span>LN</span>
            <span className="hidden phone:inline">SN</span>
            <span>NOMENCLATURE</span>
            <span className="text-right">QTY</span>
            <span className="text-right">CAD</span>
          </div>
          {SECTIONS.map((section) => (
            <div key={section}>
              <div className="px-8 pt-8 opacity-40">{section}</div>
              {BASICS_MANIFEST.filter((i) => i.section === section).map(
                (item) => (
                  <LedgerRow key={item.sn} item={item} line={++line} />
                )
              )}
            </div>
          ))}
          <div className="pt-8">
            <Rule />
          </div>
          <div className="px-8 flex flex-wrap justify-between gap-x-16">
            <span>
              {BASICS_MANIFEST.length} LINE ITEMS · CAD MO / QTR / SEMI
            </span>
            <span className="opacity-60">COGS WITHHELD</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-y-8" aria-label="Price">
        <Heading>PRICE</Heading>
        <div className="px-8">
          USD {BASICS_PRICE_USD}.00 / MONTH. ONE BOX. ADDITIVE TO USERSHIP.
        </div>
        <div className="px-8 opacity-60">
          ENLISTMENT OPENS WITH MONTH 2 INCREMENT. LEDGER IS PUBLIC.
        </div>
      </section>

      <StatusLine
        cells={[`AS OF ${stamp} UTC`, 'READ-ONLY', 'ISSUE, DO NOT SELL']}
      />
    </div>
  )
}

export default Basics
