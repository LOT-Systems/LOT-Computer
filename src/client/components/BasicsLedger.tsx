/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// BASICS LEDGER — pure render, no stores (safe for the public entry).
// BASICS — the hardware/physical layer of the LOT® System.
// LOT-FM-001 / CIVILIAN RATION SUBSCRIPTION. MONTH 1: LEDGER & DOCTRINE.
//
// Renders the OPEN TAB (§5): doctrine, 23-item manifest (nomenclature +
// cadence; COGS withheld), price line, terms, load matrix, status line.
// Read-only. UPGRADE control is rendered but held until Month 2 (§5.2).
//
// House style (§4): one font, one weight, one size. White ground, black ink.
// Hierarchy by inversion only. 2px rules. Square corners. No icons.

import * as React from 'react'
import {
  BASICS_DOC_ID,
  BASICS_DOC_REV,
  BASICS_DOCTRINE,
  BASICS_MANIFEST,
  BASICS_PRICE_LINE,
  BASICS_TERMS,
  BasicsPlanState,
  basicsLoadMatrix,
  basicsStatusLine,
} from '#shared/constants/basics'

const Section: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <section className="mt-24">
    <div className="lot-invert lot-field">{label}</div>
    <div className="lot-rule-b">{children}</div>
  </section>
)

export const StatusLine: React.FC<{ state: BasicsPlanState }> = ({ state }) => (
  <div
    className="lot-invert lot-field lot-cursor"
    role="status"
    aria-live="polite"
  >
    {basicsStatusLine(state, null)}
  </div>
)

export const BasicsLedger: React.FC<{ state: BasicsPlanState }> = ({
  state,
}) => {
  const matrix = React.useMemo(() => basicsLoadMatrix(), [])
  const isMember = state !== 'PUBLIC'

  return (
    <div className="lot-terminal max-w-[960px] p-16 tablet:p-24 lot-rule lot-rule-b">
      <div className="lot-row">
        <span>DOC</span>
        <span>
          {BASICS_DOC_ID} / REV {BASICS_DOC_REV} / CLASS: UNRESTRICTED // OPEN TAB
        </span>
      </div>
      <div className="lot-row">
        <span>MOD</span>
        <span>BASICS — CIVILIAN RATION. THE PHYSICAL LAYER OF THE SYSTEM.</span>
      </div>

      <div className="mt-16">
        <StatusLine state={state} />
      </div>

      <Section label="01 DOCTRINE">
        {BASICS_DOCTRINE.map((line, i) => (
          <div key={i} className="lot-row lot-field">
            <span>{String(i + 1).padStart(2, '0')}</span>
            <span>{line}</span>
          </div>
        ))}
      </Section>

      <Section label="02 MANIFEST — 23 ITEMS">
        <div className="lot-ledger-row lot-field lot-rule-b">
          <span>ITEM</span>
          <span>NOMENCLATURE</span>
          <span className="lot-col-class">CLASS</span>
          <span className="lot-col-cadence">ISSUE CADENCE</span>
        </div>
        {BASICS_MANIFEST.map((item) => (
          <div key={item.code} className="lot-ledger-row lot-field">
            <span>{item.code}</span>
            <span>{item.nomenclature}</span>
            <span className="lot-col-class">{item.class}</span>
            <span className="lot-col-cadence">{item.cadence}</span>
          </div>
        ))}
      </Section>

      <Section label="03 LOAD — 12-MONTH CYCLE">
        <div className="lot-scroll-x lot-field">
          <div className="lot-matrix lot-rule-b">
            <span>ITEM</span>
            {matrix.map((m) => (
              <span key={m.month}>{String(m.month).padStart(2, '0')}</span>
            ))}
          </div>
          {BASICS_MANIFEST.map((item) => (
            <div key={item.code} className="lot-matrix">
              <span>{item.code}</span>
              {matrix.map((m) =>
                m.codes.includes(item.code) ? (
                  <span key={m.month} className="lot-invert text-center">
                    X
                  </span>
                ) : (
                  <span key={m.month} className="text-center">
                    .
                  </span>
                )
              )}
            </div>
          ))}
          <div className="lot-matrix lot-rule">
            <span>QTY</span>
            {matrix.map((m) => (
              <span key={m.month}>{String(m.codes.length).padStart(2, '0')}</span>
            ))}
          </div>
        </div>
      </Section>

      <Section label="04 PRICE">
        <div className="lot-field">{BASICS_PRICE_LINE}</div>
        <div className="lot-field">
          ADDITIVE TO USERSHIP (AI). NO DISCOUNT. NO EUPHEMISM.
        </div>
      </Section>

      <Section label="05 TERMS">
        {BASICS_TERMS.map((t) => (
          <div key={t.key} className="lot-field">
            <span className="lot-invert">{t.key}</span> {t.value}
          </div>
        ))}
      </Section>

      <Section label="06 UPGRADE">
        <div className="lot-field py-8">
          {isMember ? (
            <>
              <button
                type="button"
                className="lot-key"
                disabled
                aria-disabled="true"
                title="ROSTER INTAKE OPENS IN MONTH 2"
              >
                UPGRADE → BASIC
              </button>
              <div className="mt-8">
                ROSTER INTAKE NOT YET OPEN. HOLD POSITION.
              </div>
            </>
          ) : (
            <>
              <a className="lot-key no-underline" href="/">
                SIGN IN TO ENLIST
              </a>
              <div className="mt-8">
                UPGRADE REQUIRES USERSHIP (AI). READ FREELY. NO ACCOUNT NEEDED.
              </div>
            </>
          )}
        </div>
      </Section>

      <div className="mt-24 lot-field">ELIMINATE ONE DISTRACTION.</div>
    </div>
  )
}

