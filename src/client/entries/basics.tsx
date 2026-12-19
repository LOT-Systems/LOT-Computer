/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// LOT-FM-001 §5 — OPEN TAB public surface. Served at /basics to visitors
// without a session. Read-only. No account, no marketing layer.
import * as React from 'react'
import { render } from '#client/utils/render'
import { Basics } from '#client/components/Basics'

render(
  <div className="min-h-[100dvh] px-16 phone:px-32 tablet:px-48 desktop:px-64 py-16 phone:py-32 tablet:py-48 desktop:py-64">
    <Basics publicView />
  </div>
)
