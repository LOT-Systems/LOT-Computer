/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'
import type { LotEmailChannel, LotEmailPerson } from '#shared/types'

/**
 * LOT® Email — pre-addressed compose target for the Sync Mail panel.
 * Set by Cohort Connect ("Email") or by "Reply" on an inbox message.
 */
export const $emailComposeTo = atom<
  (LotEmailPerson & { channel: LotEmailChannel; subject?: string | null }) | null
>(null)
