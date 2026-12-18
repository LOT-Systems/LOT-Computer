/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * BASICS — LOT-FM-001 · BASIC (RATION) · OPEN TAB
 *
 * Month 1 surface: read-only public ledger. Nomenclature + cadence.
 * COGS withheld (never imported client-side).
 *
 * House style (non-negotiable): LiberationMono-Bold, white ground / black ink,
 * inversion-only hierarchy, 2px rules, square corners, fixed character grid,
 * IBM 3270 register. No color, no radius, no icons.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import {
  RATION_LOAD,
  RATION_PRICE_USD,
  RATION_PLAN_CODE,
  DOCTRINE,
  CADENCE_INTERVAL,
  type RationItem,
} from '#shared/basics/manifest'

const INK = '#000'
const GROUND = '#fff'
const RULE = `2px solid ${INK}`

const rootStyle: React.CSSProperties = {
  fontFamily: "'Liberation Mono', 'LiberationMono-Bold', 'Courier New', Courier, monospace",
  fontWeight: 700,
  background: GROUND,
  color: INK,
  border: RULE,
  borderRadius: 0,
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: 0,
  lineHeight: '1.5rem',
  maxWidth: '80ch',
  textTransform: 'uppercase',
}

const invert: React.CSSProperties = { background: INK, color: GROUND }
const cell: React.CSSProperties = { padding: '0 1ch', whiteSpace: 'nowrap', verticalAlign: 'top' }

/** One status line: inverted bar, fields separated by a fixed-width gap. */
function StatusLine({ fields }: { fields: string[] }) {
  return (
    <div
      role="status"
      style={{ ...invert, padding: '0 1ch', display: 'flex', flexWrap: 'wrap', columnGap: '3ch' }}
    >
      {fields.map((f) => (
        <span key={f}>{f}</span>
      ))}
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section style={{ borderTop: RULE }}>
      <div style={{ padding: '0 1ch', borderBottom: RULE }}>{label}</div>
      <div>{children}</div>
    </section>
  )
}

const CADENCE_SHORT: Record<RationItem['cadence'], string> = {
  MONTHLY: '1 MO',
  BIMONTHLY: '2 MO',
  QUARTERLY: '3 MO',
  SEMIANNUAL: '6 MO',
}

function Ledger() {
  const [selected, setSelected] = React.useState<number | null>(null)
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', borderSpacing: 0 }}>
        <thead>
          <tr style={{ borderBottom: RULE }}>
            <th style={{ ...cell, textAlign: 'left' }}>LN</th>
            <th style={{ ...cell, textAlign: 'left' }}>NOMENCLATURE</th>
            <th style={{ ...cell, textAlign: 'right' }}>ISSUE</th>
            <th style={{ ...cell, textAlign: 'right' }}>EVERY</th>
          </tr>
        </thead>
        <tbody>
          {RATION_LOAD.map((item, i) => {
            const on = selected === i
            return (
              <tr
                key={item.nsn}
                onClick={() => setSelected(on ? null : i)}
                title={item.nsn}
                style={{ cursor: 'pointer', ...(on ? invert : null) }}
              >
                <td style={cell}>{item.line}</td>
                <td style={{ ...cell, whiteSpace: 'normal' }}>{item.nomenclature}</td>
                <td style={{ ...cell, textAlign: 'right' }}>{item.qty} {item.ui}</td>
                <td style={{ ...cell, textAlign: 'right' }}>{CADENCE_SHORT[item.cadence]}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Totals() {
  const perYear = RATION_LOAD.reduce((s, i) => s + (12 / CADENCE_INTERVAL[i.cadence]) * i.qty, 0)
  return (
    <div style={{ borderTop: RULE, padding: '0 1ch', display: 'flex', flexWrap: 'wrap', columnGap: '3ch' }}>
      <span>LINES {String(RATION_LOAD.length).padStart(2, '0')}</span>
      <span>UNITS / YR {perYear}</span>
      <span>COGS WITHHELD</span>
    </div>
  )
}

export function Basics() {
  const me = useStore(stores.me)
  const onStrength = false // Month 2: driven by UPGRADE state machine.

  return (
    <div className="lot-basics" style={rootStyle} data-module="LOT-FM-001">
      <StatusLine
        fields={[
          `LOT® ${RATION_PLAN_CODE}`,
          'RATION',
          `STATUS: ${onStrength ? 'ON STRENGTH' : me ? 'USERSHIP / AI' : 'OPEN TAB'}`,
          'NEXT ISSUE: —',
        ]}
      />

      <Section label="DOCTRINE">
        <div style={{ padding: '0 1ch' }}>
          {DOCTRINE.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </Section>

      <Section label="TERMS">
        <div style={{ padding: '0 1ch' }}>
          <div>USD {RATION_PRICE_USD} / MO. ADDITIVE TO USERSHIP.</div>
          <div>ISSUED MONTHLY. SHIPPED GROUND. STAND DOWN ANY MONTH.</div>
        </div>
      </Section>

      <Section label={`MANIFEST · ${RATION_LOAD.length}-ITEM LOAD`}>
        <Ledger />
        <Totals />
      </Section>

      <div style={{ borderTop: RULE }}>
        <div style={{ padding: '0 1ch', opacity: 1 }}>
          {me ? 'UPGRADE: NOT YET ISSUED. ROSTER OPENS NEXT CYCLE.' : 'ENLISTMENT: VIA USERSHIP. ROSTER OPENS NEXT CYCLE.'}
        </div>
      </div>
    </div>
  )
}
