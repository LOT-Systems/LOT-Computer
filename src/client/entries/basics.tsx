/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// OPEN TAB — public (logged-out) Basics surface. LOT-FM-001.
import * as React from 'react'
import '#client/stores/theme'
import { render } from '#client/utils/render'
import { Layout } from '#client/components/ui'
import { Basics } from '#client/components/Basics'

render(
  <Layout>
    <Basics />
  </Layout>
)
