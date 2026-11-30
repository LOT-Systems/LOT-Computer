/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// LOT-FM-001 / MONTH 1 — OPEN TAB. Read-only ledger. COGS withheld.

import * as React from 'react'
import {
  BASIC_CLASS_LABEL,
  BASIC_COGS_CEILING_USD,
  BASIC_DOCTRINE,
  BASIC_ITEM_COUNT,
  BASIC_MANIFEST,
  BASIC_PRICE_USD,
  cadenceLabel,
} from '#shared/basics'

export const StatusLine = ({ left, right }: { left: string; right?: string }) => {
  const [now, setNow] = React.useState(() => stamp())
  React.useEffect(() => {
    const t = setInterval(() => setNow(stamp()), 30_000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="lb-status" role="status">
      <span>{left}</span>
      <span>{right ?? now}</span>
    </div>
  )
}

function stamp() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}${p(d.getUTCMinutes())}Z`
}

export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="lb-section">
    <h2 className="lb-h">{title}</h2>
    {children}
  </section>
)

export const Doctrine = () => (
  <Section title="DOCTRINE">
    <ol className="lb-doctrine">
      {BASIC_DOCTRINE.map((l, i) => (
        <li key={i}>
          <span className="lb-dim">{String(i + 1).padStart(2, '0')}</span> {l}
        </li>
      ))}
    </ol>
  </Section>
)

export const PriceLine = () => (
  <div className="lb-price">
    <span>BASIC RATION</span>
    <span>USD {BASIC_PRICE_USD}/MO</span>
    <span className="lb-dim">ADDITIVE TO USERSHIP · CONUS · CANCEL ANY MONTH</span>
  </div>
)

export const ManifestLedger = () => (
  <Section title={`MANIFEST · ${BASIC_ITEM_COUNT} LINES`}>
    <table className="lb-ledger">
      <thead>
        <tr>
          <th>NSN</th>
          <th>NOMENCLATURE</th>
          <th>ISSUE</th>
          <th>CADENCE</th>
          <th className="lb-hide-sm">CLASS</th>
        </tr>
      </thead>
      <tbody>
        {BASIC_MANIFEST.map((it) => (
          <tr key={it.nsn}>
            <td>{it.nsn.slice(4)}</td>
            <td className="lb-nom">{it.nomenclature}</td>
            <td>{it.qty} {it.ui}</td>
            <td>{cadenceLabel(it.cadence)}</td>
            <td className="lb-hide-sm">{BASIC_CLASS_LABEL[it.cls]}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="lb-note">
      COST OF ISSUE WITHHELD. LANDED CEILING USD {BASIC_COGS_CEILING_USD} PER ISSUE, VERIFIED EVERY CYCLE.
      SIZED LINES DRAWN FROM YOUR ROSTER.
    </p>
  </Section>
)

export const OpenTab = () => (
  <>
    <StatusLine left="LOT-FM-001 · BASIC · OPEN TAB" />
    <header className="lb-head">
      <h1>BASICS</h1>
      <p>THE PHYSICAL ISSUE OF THE LOT® SYSTEM. WHAT YOU USE EVERY DAY, ON CADENCE, BEFORE YOU RUN OUT.</p>
    </header>
    <PriceLine />
    <Doctrine />
    <ManifestLedger />
  </>
)
