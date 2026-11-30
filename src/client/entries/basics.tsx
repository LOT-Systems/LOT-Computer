/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// Public OPEN TAB — served at /basics to logged-out visitors.
import * as React from 'react'
import { render } from '#client/utils/render'
import { OpenTab } from '#client/components/Basics/Ledger'

document.title = 'LOT — Basics'

render(
  <div className="lot-basic lb-public">
    <OpenTab />
    <div className="lb-section lb-actions">
      <a className="lb-btn" href="/">SIGN IN TO ENLIST</a>
    </div>
  </div>
)
