/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'
import type { LotEmailPerson, LotEmailSource } from '#shared/types'

/**
 * Pending compose target for LOT® Email in Sync.
 * Set by Cohort ("Email") — Sync opens a compose form for this person.
 */
export const $lotEmailComposeTo = atom<
  (LotEmailPerson & { source: LotEmailSource }) | null
>(null)
