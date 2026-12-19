/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * BASICS — the hardware / physical layer of the LOT® System.
 * LOT-FM-001 REV A · MODULE: BASIC (RATION) · 90-DAY BUILD · MONTH 1
 *
 * OPEN TAB: read-only ledger of what LOT issues and on what terms.
 * House style (§3–§4): one monospace bold face, one size, inversion-only
 * hierarchy, 2px rules, square corners, fixed character grid, no icons,
 * no color beyond the active theme's ink/ground pair.
 *
 * Ink/ground map to the theme's acc/bac tokens so inversion stays legible in
 * every LOT theme; on the default theme this is black ink on white ground.
 */

import * as React from 'react'
import {
  getPublicLedger,
  type PublicLedger,
  type PublicLedgerItem,
} from '#shared/constants/ration'

type Audience = 'PUBLIC' | 'USERSHIP' | 'MEMBER'

type Props = {
  /** Rendered on the public /basics entry for strangers (no account). */
  publicView?: boolean
  /** Signed-in user's tags (for USERSHIP vs. plain member audience). */
  tags?: string[]
}

const FONT =
  '"LiberationMono-Bold", "Liberation Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

// One field, one size. Nothing scales for emphasis.
const terminalStyle: React.CSSProperties = {
  fontFamily: FONT,
  fontWeight: 700,
  fontSize: '13px',
  lineHeight: '20px',
  letterSpacing: 0,
  textTransform: 'uppercase',
  borderRadius: 0,
}

const RULE = 'border-t-2 border-acc'

// Inverted field: black field / white glyph. The only emphasis permitted.
const Inv: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <span className={`bg-acc text-bac px-[6px] ${className ?? ''}`}>{children}</span>
)

const Section: React.FC<{ code: string; title: string; children: React.ReactNode }> = ({
  code,
  title,
  children,
}) => (
  <section className={`${RULE} pt-[6px]`}>
    <div className="mb-[12px]">
      <Inv>
        {code} {title}
      </Inv>
    </div>
    {children}
  </section>
)

/** §4.3 STATUS LINE — "ON STRENGTH | NEXT ISSUE: DD-MM | TIER: ____" */
export const StatusLine: React.FC<{ audience: Audience }> = ({ audience }) => {
  const cells: string[] =
    audience === 'PUBLIC'
      ? ['TAB: OPEN', 'READ-ONLY', 'TIER: PUBLIC']
      : audience === 'USERSHIP'
        ? ['OFF STRENGTH', 'NEXT ISSUE: --–--', 'TIER: USERSHIP (AI)']
        : ['OFF STRENGTH', 'NEXT ISSUE: --–--', 'TIER: MEMBER']
  return (
    <div className="bg-acc text-bac px-[6px] py-[2px] flex flex-wrap gap-x-[2ch]">
      {cells.map((c, i) => (
        <span key={c}>
          {i > 0 && <span aria-hidden>|&nbsp;&nbsp;</span>}
          {c}
        </span>
      ))}
    </div>
  )
}

/** §4.3 MANIFEST — 23-line ledger, one line per item, inverted header. */
const Manifest: React.FC<{ items: PublicLedgerItem[] }> = ({ items }) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse">
      <thead>
        <tr className="bg-acc text-bac text-left">
          <th className="px-[6px] font-[inherit] w-[6ch]">ITEM</th>
          <th className="px-[6px] font-[inherit]">NOMENCLATURE</th>
          <th className="px-[6px] font-[inherit] w-[12ch] hidden tablet:table-cell">CLASS</th>
          <th className="px-[6px] font-[inherit] tablet:w-[18ch]">CADENCE</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.code} className="border-b border-acc/30 align-top">
            <td className="px-[6px] tabular-nums">{item.code}</td>
            <td className="px-[6px] whitespace-normal">{item.nomenclature}</td>
            <td className="px-[6px] hidden tablet:table-cell">{item.class}</td>
            <td className="px-[6px] whitespace-normal [overflow-wrap:anywhere]">{item.cadence}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="px-[6px] pt-[6px] opacity-60">
      {items.length} LINES. COGS WITHHELD. MONOCHROME. UNBRANDED AT ITEM LEVEL.
    </div>
  </div>
)

/** §6.3 UPGRADE CONTROL — rendered, gated by auth state. Month 1: gated. */
const UpgradeControl: React.FC<{ audience: Audience }> = ({ audience }) => {
  const gate =
    audience === 'PUBLIC'
      ? 'SIGN IN AS USERSHIP (AI) TO UPGRADE.'
      : audience === 'USERSHIP'
        ? 'ROSTER CLOSED. INTAKE OPENS NEXT PHASE.'
        : 'USERSHIP (AI) REQUIRED BENEATH BASIC.'
  return (
    <div className="flex flex-col gap-y-[6px]">
      <button
        type="button"
        disabled
        aria-disabled
        className="self-start border-2 border-acc px-[6px] py-[2px] opacity-40 cursor-not-allowed"
        style={{ ...terminalStyle, background: 'transparent', color: 'inherit' }}
      >
        UPGRADE → BASIC
      </button>
      <div>{gate}</div>
      {audience === 'PUBLIC' && (
        <a href="/login" className="self-start underline">
          SIGN IN
        </a>
      )}
    </div>
  )
}

export const BasicsView: React.FC<{ ledger: PublicLedger; audience: Audience }> = ({
  ledger,
  audience,
}) => (
  <div style={terminalStyle} className="flex flex-col gap-y-[24px] max-w-[96ch]">
    <header className="flex flex-col gap-y-[6px]">
      <div>
        LOT SYSTEMS / BASICS / {ledger.doc.id} REV {ledger.doc.rev}
      </div>
      <div className="opacity-60">CLASS: {ledger.doc.class}</div>
      <StatusLine audience={audience} />
    </header>

    <Section code="01" title="DOCTRINE">
      <ol className="flex flex-col">
        {ledger.doctrine.map((line, i) => (
          <li key={i} className="flex gap-x-[2ch]">
            <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            <span>{line}</span>
          </li>
        ))}
      </ol>
    </Section>

    <Section code="02" title="RATION LOAD / 23 ITEMS">
      <Manifest items={ledger.manifest} />
    </Section>

    <Section code="03" title="PRICE">
      <div>{ledger.priceLine}</div>
      <div className="opacity-60">BILLED MONTHLY. ADDITIVE TO USERSHIP (AI).</div>
    </Section>

    <Section code="04" title="TERMS">
      <dl className="flex flex-col">
        {ledger.terms.map((t) => (
          <div key={t.key} className="grid grid-cols-[15ch_1fr] tablet:grid-cols-[20ch_1fr] gap-x-[2ch]">
            <dt>{t.key}</dt>
            <dd>{t.value}</dd>
          </div>
        ))}
      </dl>
    </Section>

    <Section code="05" title="UPGRADE">
      <UpgradeControl audience={audience} />
    </Section>

    <footer className={`${RULE} pt-[6px]`}>
      <Inv>{ledger.directive}</Inv>
      <span className="lot-ration-cursor" aria-hidden>
        _
      </span>
    </footer>
  </div>
)

export const Basics: React.FC<Props> = ({ publicView = false, tags }) => {
  // The ledger is static doctrine; render from the shared register directly so
  // the tab paints instantly and works offline. /api/public/basics serves the
  // identical payload for external readers.
  const ledger = React.useMemo(getPublicLedger, [])
  const audience: Audience = publicView
    ? 'PUBLIC'
    : (tags || []).some((t) => t.toLowerCase() === 'usership')
      ? 'USERSHIP'
      : 'MEMBER'
  return <BasicsView ledger={ledger} audience={audience} />
}
