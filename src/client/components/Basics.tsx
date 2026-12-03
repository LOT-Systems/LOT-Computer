/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// ============================================================================
// LOT-FM-001 · BASIC (RATION) MODULE · OPEN TAB
// Month 1 — LEDGER & DOCTRINE. Read-only.
//
// House style: LiberationMono-Bold, white ground / black ink, inversion-only
// hierarchy, 2px rules, square corners, fixed character grid. No color, no
// radius, no icons. Styles live in index.css under `.lot-basic`.
// ============================================================================

import * as React from 'react'
import { useStore } from '@nanostores/react'
import dayjs from 'dayjs'
import * as stores from '#client/stores'
import { useDocumentTitle } from '#client/utils/hooks'
import {
  BASIC_FM_REF,
  BASIC_MODULE_REV,
  BASIC_MANIFEST,
  BASIC_SECTIONS,
  BASIC_DOCTRINE,
  BASIC_TERMS,
  BASIC_CADENCE_LABEL,
  BASIC_STATE_LABEL,
  basicLoadProfile,
  type BasicCadence,
} from '#shared/constants/basics'

type EnvelopeVerdict = {
  withinCeiling: boolean
  marginHolds: boolean
  basis: string
}

const CADENCE_SHORT: Record<BasicCadence, string> = { 1: 'MO', 3: 'QTR', 6: 'SEMI' }

const pad2 = (n: number) => String(n).padStart(2, '0')

function useEnvelopeVerdict(): EnvelopeVerdict | null | 'ERR' {
  const [verdict, setVerdict] = React.useState<EnvelopeVerdict | null | 'ERR'>(null)
  React.useEffect(() => {
    let live = true
    fetch('/api/public/basics')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => live && setVerdict(d.envelope))
      .catch(() => live && setVerdict('ERR'))
    return () => {
      live = false
    }
  }, [])
  return verdict
}

const Rule: React.FC = () => <div className="lb-rule" aria-hidden />

const SectionHead: React.FC<{ code: string; title: string; right?: React.ReactNode }> = ({
  code,
  title,
  right,
}) => (
  <div className="lb-inv lb-head">
    <span>
      {code} {title}
    </span>
    {right != null && <span>{right}</span>}
  </div>
)

const Ledger: React.FC = () => (
  <section aria-label="Ration manifest">
    <SectionHead code="02" title="MANIFEST" right={`${BASIC_MANIFEST.length} LINES`} />
    <div className="lb-ledger" role="table">
      <div className="lb-row lb-row-cols" role="row">
        <span role="columnheader">SEQ</span>
        <span role="columnheader">NOMENCLATURE</span>
        <span role="columnheader" className="lb-r">QTY</span>
        <span role="columnheader" className="lb-r">ISSUE</span>
      </div>
      {BASIC_SECTIONS.map((section) => (
        <React.Fragment key={section}>
          <div className="lb-row lb-row-section" role="row">
            <span role="cell" className="lb-section">{section}</span>
          </div>
          {BASIC_MANIFEST.filter((i) => i.section === section).map((item) => (
            <div className="lb-row" role="row" key={item.seq}>
              <span role="cell">{item.seq}</span>
              <span role="cell">{item.nomenclature}</span>
              <span role="cell" className="lb-r">
                {item.qty} {item.unit}
              </span>
              <span role="cell" className="lb-r">
                <span className="lb-wide">{BASIC_CADENCE_LABEL[item.cadence]}</span>
                <span className="lb-narrow">{CADENCE_SHORT[item.cadence]}</span>
              </span>
            </div>
          ))}
        </React.Fragment>
      ))}
    </div>
    <div className="lb-note">COGS WITHHELD. CADENCE: MO = EVERY ISSUE · QTR = EVERY 3RD · SEMI = EVERY 6TH.</div>
  </section>
)

const LoadProfile: React.FC = () => {
  const profile = React.useMemo(() => basicLoadProfile(12), [])
  return (
    <section aria-label="Load profile">
      <SectionHead code="03" title="LOAD PROFILE" right="ISSUES 01–12" />
      <div className="lb-profile">
        {profile.map((lines, i) => (
          <div className="lb-cell" key={i}>
            <span>{pad2(i + 1)}</span>
            <span className="lb-cell-val">{pad2(lines)}</span>
          </div>
        ))}
      </div>
      <div className="lb-note">LINES PER BOX. QUARTERLY AND SEMI-ANNUAL LINES ARE STAGGERED. NO SPIKE MONTHS.</div>
    </section>
  )
}

const StatusLine: React.FC<{ verdict: ReturnType<typeof useEnvelopeVerdict> }> = ({ verdict }) => {
  const me = useStore(stores.me)
  const envelope =
    verdict === null
      ? 'ENVELOPE …'
      : verdict === 'ERR'
        ? 'ENVELOPE NO SIGNAL'
        : verdict.withinCeiling && verdict.marginHolds
          ? 'ENVELOPE HOLDS'
          : 'ENVELOPE BREACHED'
  const unit = me ? `UNIT ${BASIC_STATE_LABEL.USERSHIP}` : 'PUBLIC'
  return (
    <div className="lb-inv lb-status" role="status">
      <span>
        {BASIC_FM_REF} · {BASIC_MODULE_REV} · OPEN TAB · READ-ONLY
      </span>
      <span>
        {unit} · {envelope} · {dayjs().format('YYYY-MM-DD')}
      </span>
    </div>
  )
}

export const Basics: React.FC<{ standalone?: boolean }> = ({ standalone = false }) => {
  useDocumentTitle('Basics')
  const me = useStore(stores.me)
  const verdict = useEnvelopeVerdict()
  const basis = verdict && verdict !== 'ERR' ? verdict.basis : null

  return (
    <div className={standalone ? 'lot-basic lot-basic-standalone' : 'lot-basic'}>
      <div className="lb-inv lb-masthead">
        <span>LOT® BASIC</span>
        <span>CIVILIAN RATION</span>
      </div>

      <section aria-label="Doctrine">
        <SectionHead code="01" title="DOCTRINE" />
        <ol className="lb-doctrine">
          {BASIC_DOCTRINE.map((line, i) => (
            <li key={i}>
              <span>{pad2(i + 1)}</span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
        <Rule />
        <div className="lb-terms">
          {BASIC_TERMS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>

      <Ledger />
      <LoadProfile />

      <section aria-label="Upgrade path">
        <SectionHead code="04" title="UPGRADE PATH" />
        <div className="lb-path">
          {(['USERSHIP', 'PENDING', 'ON_STRENGTH', 'STEADY_STATE'] as const).map((s, i) => (
            <React.Fragment key={s}>
              {i > 0 && <span className="lb-arrow">→</span>}
              <span className={me && s === 'USERSHIP' ? 'lb-inv lb-step' : 'lb-step'}>
                {BASIC_STATE_LABEL[s]}
              </span>
            </React.Fragment>
          ))}
        </div>
        <div className="lb-note">
          {me ? 'ENLISTMENT OPENS NEXT CYCLE. YOU WILL BE CALLED.' : 'BASIC IS ISSUED TO USERSHIP MEMBERS ONLY.'}
          {basis && ` ENVELOPE BASIS: ${basis}.`}
        </div>
        {standalone && !me && (
          <div className="lb-terms">
            <a className="lb-link" href="/">
              SIGN IN
            </a>
            <a className="lb-link" href="/about">
              ABOUT LOT®
            </a>
          </div>
        )}
      </section>

      <StatusLine verdict={verdict} />
    </div>
  )
}
