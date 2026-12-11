/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * BASICS — BASIC (RATION) / OPEN TAB
 * LOT-FM-001 REV A §4.3 screen archetypes, §5 OPEN TAB, §6.3 UPGRADE control.
 *
 * MONTH 1 BUILD: READ-ONLY. Status line, doctrine, 23-line manifest ledger,
 * cadence grid, price line, terms. UPGRADE control rendered and gated by auth
 * state; the roster opens in Month 2.
 *
 * Renders in two contexts:
 *   - in-app Basics tab (signed in, uses `me`)
 *   - public /basics page (no account; `publicView`)
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { useDocumentTitle } from '#client/utils/hooks'
import {
  RATION_MANIFEST,
  RATION_ITEM_COUNT,
  RATION_DOCTRINE,
  RATION_TERMS,
  RATION_PRICE_LINE,
  RATION_TIER,
  RATION_STATE_LABEL,
  RationState,
  pad2,
} from '#shared/constants/ration'

type View = 'LEDGER' | 'CADENCE'

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

export function resolveRationState(
  me: { tags?: string[] } | null | undefined,
  publicView: boolean
): RationState {
  if (publicView || !me) return 'PUBLIC'
  const tags = (me.tags || []).map((t) => t.toLowerCase())
  // Month 2: PENDING / ON_STRENGTH / STEADY_STATE resolve from the roster record.
  return tags.includes('usership') ? 'USERSHIP' : 'MEMBER'
}

function StatusLine({ state }: { state: RationState }) {
  // §4.3 [ STATUS LINE ] ON STRENGTH | NEXT ISSUE: DD-MM | TIER: ____
  const tier = state === 'USERSHIP' ? 'USERSHIP (AI)' : state === 'MEMBER' ? 'NONE' : RATION_TIER
  return (
    <div className="lt-inv lt-bar" role="status" aria-label="Status line">
      {RATION_STATE_LABEL[state]} | NEXT ISSUE: --.-- | TIER: {tier}
    </div>
  )
}

function SectionHead({ children }: { children: React.ReactNode }) {
  return <div className="lt-inv lt-bar">{children}</div>
}

function Ledger() {
  return (
    <div role="table" aria-label="Ration manifest">
      <div className="lt-row lt-ledger lt-rule-b" role="row">
        <span role="columnheader">ITEM</span>
        <span role="columnheader">NOMENCLATURE</span>
        <span role="columnheader" className="lt-col-class">CLASS</span>
        <span role="columnheader">CADENCE</span>
      </div>
      {RATION_MANIFEST.map((item) => (
        <div key={item.code} className="lt-row lt-ledger" role="row">
          <span role="cell">{item.code}</span>
          <span role="cell">{item.nomenclature}</span>
          <span role="cell" className="lt-col-class">{item.class}</span>
          <span role="cell">{item.cadence}</span>
        </div>
      ))}
    </div>
  )
}

function CadenceGrid() {
  return (
    <div role="table" aria-label="Issue cadence by month">
      <div className="lt-row lt-cad lt-rule-b" role="row">
        <span role="columnheader">ITEM</span>
        {MONTHS.map((m) => (
          <span key={m} role="columnheader">{pad2(m)}</span>
        ))}
      </div>
      {RATION_MANIFEST.map((item) => (
        <div key={item.code} className="lt-row lt-cad" role="row" title={item.nomenclature}>
          <span role="cell">{item.code}</span>
          {MONTHS.map((m) => (
            <span key={m} role="cell" className={item.months.includes(m) ? '' : 'lt-dim'}>
              {item.months.includes(m) ? 'X' : '.'}
            </span>
          ))}
        </div>
      ))}
      <div className="lt-row lt-cad lt-rule" role="row">
        <span role="cell">QTY</span>
        {MONTHS.map((m) => (
          <span key={m} role="cell">
            {pad2(RATION_MANIFEST.filter((it) => it.months.includes(m)).length)}
          </span>
        ))}
      </div>
    </div>
  )
}

function UpgradeControl({ state }: { state: RationState }) {
  // §5.3 UPGRADE CONTROL (RENDERED, GATED BY AUTH STATE)
  // §6.3 DEFAULT LABEL "UPGRADE → BASIC". Month 1: roster closed.
  if (state === 'PUBLIC') {
    return (
      <div className="lt-keys">
        <a className="lt-key" href="/">SIGN IN TO UPGRADE</a>
        <span className="lt-dim">USERSHIP (AI) REQUIRED.</span>
      </div>
    )
  }
  if (state === 'MEMBER') {
    return (
      <div className="lt-keys">
        <button type="button" className="lt-key" disabled>UPGRADE → BASIC</button>
        <span className="lt-dim">USERSHIP (AI) REQUIRED BEFORE UPGRADE.</span>
      </div>
    )
  }
  return (
    <div className="lt-keys">
      <button type="button" className="lt-key" disabled aria-describedby="lt-roster-note">
        UPGRADE → BASIC
      </button>
      <span id="lt-roster-note" className="lt-dim">ROSTER NOT YET OPEN. STAND BY.</span>
    </div>
  )
}

export function Basics({ publicView = false }: { publicView?: boolean }) {
  const me = useStore(stores.me)
  const state = resolveRationState(me, publicView)
  const [view, setView] = React.useState<View>('LEDGER')

  useDocumentTitle(publicView ? 'Open Tab' : 'Basics')

  return (
    <div className="lot-term" data-lot-basics="month-1">
      <StatusLine state={state} />

      <div className="lt-section lt-bar">
        <div>LOT-FM-001 // BASIC (RATION) // OPEN TAB</div>
        <div className="lt-dim">CLASS: UNRESTRICTED. READ-ONLY.</div>
      </div>

      <div className="lt-section">
        <SectionHead>DOCTRINE</SectionHead>
        <div className="lt-bar">
          {RATION_DOCTRINE.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>

      <div className="lt-section">
        <SectionHead>MANIFEST — {RATION_ITEM_COUNT} ITEMS</SectionHead>
        <div className="lt-bar lt-keys" style={{ margin: '8px 0' }}>
          {(['LEDGER', 'CADENCE'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              className="lt-key"
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
        {view === 'LEDGER' ? <Ledger /> : <CadenceGrid />}
      </div>

      <div className="lt-section">
        <SectionHead>PRICE</SectionHead>
        <div className="lt-bar">{RATION_PRICE_LINE}</div>
        <div className="lt-bar lt-dim">ADD-ON TO USERSHIP (AI). BILLED MONTHLY. NO PRICE EUPHEMISM.</div>
      </div>

      <div className="lt-section">
        <SectionHead>TERMS</SectionHead>
        {RATION_TERMS.map((t) => (
          <div key={t.term} className="lt-row lt-kv">
            <span>{t.term}</span>
            <span>{t.directive}</span>
          </div>
        ))}
      </div>

      <div className="lt-section">
        <SectionHead>UPGRADE</SectionHead>
        <div className="lt-bar" style={{ marginTop: 8 }}>
          <UpgradeControl state={state} />
        </div>
      </div>

      <div className="lt-section lt-rule lt-bar">
        <span className="lt-cursor">END OF LEDGER // LOT-FM-001 // REV A </span>
      </div>
    </div>
  )
}
