/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom } from 'nanostores'
import { goTo } from './router.js'

/**
 * LOT® Mail prefill — set by Sync (reply) and Cohort Connect (Email),
 * consumed once by the primary Log editor, which appends
 * "/email to <name>." on a fresh line.
 */
export const $lotMailPrefill = atom<string | null>(null)

export function composeLotMail(name: string) {
  $lotMailPrefill.set(name.replace(/[.\s]+$/, '').trim())
  goTo('logs')
}
