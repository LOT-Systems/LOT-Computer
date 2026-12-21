/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · BASIC (RATION) — OPEN TAB
 *
 * MONTH 1 increment: read-only ledger. Doctrine, price line, 23-line manifest
 * (nomenclature + cadence, landed cost withheld), status line.
 * Rendered in-app (logged in, Basics tab) and publicly at /basics (logged out).
 */

import * as React from 'react'
import { cn } from '#client/utils'
import {
  BASICS_BILLING,
  BASICS_DOCTRINE,
  BASICS_FM,
  BASICS_MANIFEST,
  BASICS_MODULE,
  BASICS_PRICE_USD,
  BASICS_REVISION,
  BasicsCadence,
  BasicsEnvelope,
  BasicsPublicPayload,
  CADENCE_CODE,
  CADENCE_LABEL,
  CLASS_LABEL,
} from '#shared/basics'
import { StatusLine } from './StatusLine'
import { T, TERMINAL_FONT } from './terminal'

type Props = {
  /** Public (logged-out) surface vs in-app tab. */
  publicSurface?: boolean
  /** Membership state label for the status line. Month 2 wires real state. */
  stateLabel?: string
}

const CADENCES: BasicsCadence[] = [1, 2, 3, 6]

function useEnvelope(): BasicsEnvelope | null {
  const [env, setEnv] = React.useState<BasicsEnvelope | null>(null)
  React.useEffect(() => {
    let alive = true
    fetch('/api/public/basics')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: BasicsPublicPayload | null) => {
        if (alive && d?.envelope) setEnv(d.envelope)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return env
}

const SectionHead: React.FC<{ children: React.ReactNode; right?: React.ReactNode }> = ({
  children,
  right,
}) => (
  <div className={cn(T.invert, T.upper, 'px-8 py-4 flex justify-between gap-x-16')}>
    <span>{children}</span>
    {right && <span className="whitespace-nowrap">{right}</span>}
  </div>
)

export const Basics: React.FC<Props> = ({ publicSurface = false, stateLabel = '—' }) => {
  const envelope = useEnvelope()
  const envelopeLabel = envelope
    ? envelope.ceiling === 'WITHIN' && envelope.margin === 'WITHIN'
      ? 'WITHIN'
      : 'BREACH'
    : '—'

  return (
    <section
      aria-label="LOT Basics — ration manifest"
      className={cn(T.ground, T.upper, 'flex flex-col gap-y-24 max-w-[720px] w-full')}
      style={TERMINAL_FONT}
      data-lot-fm="001"
    >
      {/* HEADER */}
      <div className={T.box}>
        <SectionHead right={BASICS_REVISION}>
          {BASICS_FM} · {BASICS_MODULE} (RATION)
        </SectionHead>
        <div className="px-8 py-8 flex flex-col gap-y-8">
          <div>CIVILIAN RATION SUBSCRIPTION · ONE LOAD · ISSUED ON CADENCE</div>
          <div className={cn(T.ruleTop, 'pt-8 flex flex-wrap justify-between gap-x-16')}>
            <span>PRICE</span>
            <span>
              USD {BASICS_PRICE_USD} / MO · {BASICS_BILLING}
            </span>
          </div>
        </div>
      </div>

      {/* DOCTRINE */}
      <div className={T.box}>
        <SectionHead>DOCTRINE</SectionHead>
        <ol className="px-8 py-8 flex flex-col gap-y-4 list-none m-0">
          {BASICS_DOCTRINE.map((line, i) => (
            <li key={i} className="flex gap-x-8">
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* MANIFEST LEDGER */}
      <div className={T.box}>
        <SectionHead right={`${BASICS_MANIFEST.length} LINES`}>MANIFEST · RATION LOAD</SectionHead>
        <div role="table" aria-label="Ration manifest" className="w-full">
          <div
            role="row"
            className={cn(T.ruleBottom, 'grid px-8 py-4 gap-x-8')}
            style={{ gridTemplateColumns: '3ch 1fr 3ch 3ch 3ch' }}
          >
            <span role="columnheader">LN</span>
            <span role="columnheader">NOMENCLATURE</span>
            <span role="columnheader">UI</span>
            <span role="columnheader" className="text-right">QTY</span>
            <span role="columnheader" className="text-right">CAD</span>
          </div>
          {BASICS_MANIFEST.map((item) => (
            <div
              key={item.line}
              role="row"
              className="grid px-8 py-2 gap-x-8 hover:bg-acc hover:text-bac"
              style={{ gridTemplateColumns: '3ch 1fr 3ch 3ch 3ch' }}
              title={`${CLASS_LABEL[item.cls]} · ${CADENCE_LABEL[item.cadence]}`}
            >
              <span role="cell">{item.line}</span>
              <span role="cell" className="break-words min-w-0">
                {item.nomenclature}
              </span>
              <span role="cell">{item.ui}</span>
              <span role="cell" className="text-right">{item.qty}</span>
              <span role="cell" className="text-right">{CADENCE_CODE[item.cadence]}</span>
            </div>
          ))}
          <div className={cn(T.ruleTop, 'px-8 py-4 flex flex-wrap gap-x-16')}>
            {CADENCES.map((c) => (
              <span key={c} className="whitespace-nowrap">
                {CADENCE_CODE[c]} = {CADENCE_LABEL[c]}
              </span>
            ))}
          </div>
          <div className={cn(T.ruleTop, 'px-8 py-4')}>LANDED COST: WITHHELD · ENVELOPE PUBLISHED BELOW</div>
        </div>
      </div>

      {/* TERMS */}
      <div className={T.box}>
        <SectionHead>TERMS</SectionHead>
        <div className="px-8 py-8 flex flex-col gap-y-4">
          <div>01 ELIGIBILITY: USERSHIP (AI PLAN) MEMBERS.</div>
          <div>02 UPGRADE: USERSHIP / AI → BASIC. ADDITIVE. AI PLAN RETAINED.</div>
          <div>03 STAND DOWN: ANY TIME. RATION STOPS. AI PLAN REMAINS.</div>
          <div>04 SHIPPING: CONTINENTAL US. ONE CARTON PER ISSUE. MANIFEST CARD ENCLOSED.</div>
        </div>
        <div className={cn(T.ruleTop, 'px-8 py-8 flex flex-wrap items-center justify-between gap-x-16 gap-y-8')}>
          <span>ROSTER: NOT YET OPEN</span>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className={cn(T.box, T.upper, 'px-16 py-4 opacity-50 cursor-not-allowed')}
            style={TERMINAL_FONT}
            title={publicSurface ? 'Sign in to LOT to upgrade' : 'Upgrade opens with the roster'}
          >
            UPGRADE
          </button>
        </div>
      </div>

      {/* STATUS LINE */}
      <StatusLine
        fields={[
          { key: 'FM', value: '001' },
          { key: 'MOD', value: BASICS_MODULE },
          { key: 'PHASE', value: 'OPEN TAB' },
          { key: 'STATE', value: publicSurface ? 'GUEST' : stateLabel },
          { key: 'ENVELOPE', value: envelopeLabel },
          { key: 'NEXT ISSUE', value: '—' },
        ]}
      />
    </section>
  )
}
