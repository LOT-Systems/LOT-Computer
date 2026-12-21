/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · TERMINAL TOKENS (IBM 3270 register)
 *
 * Ground / ink come from the active LOT theme (bac / acc). Default theme is
 * white ground, black ink. Hierarchy is by INVERSION ONLY: bg-acc text-bac.
 * No color. No radius. No icons. Rules are 2px. Corners are square.
 *
 * NOTE: kept as .tsx so Tailwind's content glob (all .tsx under src/client) scans
 * these class tokens.
 */

import type * as React from 'react'

export const TERMINAL_FONT: React.CSSProperties = {
  fontFamily: "'Liberation Mono', 'LiberationMono-Bold', 'Courier New', ui-monospace, monospace",
  fontWeight: 700,
  letterSpacing: 0,
  fontVariantLigatures: 'none',
  fontVariantNumeric: 'tabular-nums',
}

/** Tailwind class tokens. Compose, do not improvise. */
export const T = {
  ground: 'bg-bac text-acc',
  invert: 'bg-acc text-bac',
  rule: 'border-acc border-solid',
  ruleTop: 'border-t-2 border-acc border-solid',
  ruleBottom: 'border-b-2 border-acc border-solid',
  box: 'border-2 border-acc border-solid rounded-none',
  cell: 'px-8 py-4',
  upper: 'uppercase',
} as const

/** Pad/truncate to a fixed character width. */
export const fit = (s: string | number, w: number) => {
  const str = String(s)
  return str.length > w ? str.slice(0, w) : str.padEnd(w, ' ')
}
