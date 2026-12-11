/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// PUBLIC OPEN TAB — /basics for visitors without an account (LOT-FM-001 §5).
// Signed-in members get the same surface inside the app (Basics tab).
import * as React from 'react'
import { render } from '#client/utils/render'
import { Layout } from '#client/components/ui'
import { Basics } from '#client/components/Basics'

render(
  <Layout>
    <Basics publicView />
  </Layout>
)
