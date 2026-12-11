/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Arcade Rank — the gamified evolution readout behind `/level`.
 *
 * Pure module: callers pass in earned badge rarities, nothing here reads
 * stores or localStorage. XP is weighted by rarity so a single mythic
 * unlock outweighs a pile of commons — care depth beats grind.
 *
 * Self-care rule: ranks never decay. There is no XP loss for absence;
 * the Arcade rewards return, not attendance.
 */

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'cosmic'

export const RARITY_XP: Record<Rarity, number> = {
  common: 10,
  uncommon: 25,
  rare: 60,
  epic: 150,
  legendary: 400,
  mythic: 1000,
  cosmic: 2500,
}

/** Rank ladder. `xp` is the threshold to enter the rank. Ascending. */
export const ARCADE_RANKS: { xp: number; code: string; name: string }[] = [
  { xp: 0,     code: 'R0', name: 'SIGNAL' },
  { xp: 50,    code: 'R1', name: 'OPERATOR' },
  { xp: 200,   code: 'R2', name: 'NAVIGATOR' },
  { xp: 600,   code: 'R3', name: 'PILOT' },
  { xp: 1500,  code: 'R4', name: 'ARCHITECT' },
  { xp: 4000,  code: 'R5', name: 'SAGE' },
  { xp: 10000, code: 'R6', name: 'ORACLE' },
  { xp: 25000, code: 'R7', name: 'COSMONAUT' },
]

export interface ArcadeRank {
  xp: number
  code: string
  name: string
  nextName: string | null
  xpToNext: number | null
  progress: number // 0..1 inside the current rank band
  badgeCount: number
  rarityCounts: Partial<Record<Rarity, number>>
}

export function computeArcadeRank(rarities: Rarity[]): ArcadeRank {
  const rarityCounts: Partial<Record<Rarity, number>> = {}
  let xp = 0
  for (const r of rarities) {
    if (!(r in RARITY_XP)) continue
    xp += RARITY_XP[r]
    rarityCounts[r] = (rarityCounts[r] || 0) + 1
  }
  let idx = 0
  for (let i = 0; i < ARCADE_RANKS.length; i++) {
    if (xp >= ARCADE_RANKS[i].xp) idx = i
  }
  const cur = ARCADE_RANKS[idx]
  const next = ARCADE_RANKS[idx + 1] || null
  const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1
  return {
    xp,
    code: cur.code,
    name: cur.name,
    nextName: next ? next.name : null,
    xpToNext: next ? next.xp - xp : null,
    progress: Math.max(0, Math.min(1, progress)),
    badgeCount: rarities.length,
    rarityCounts,
  }
}

/** 10-cell ASCII bar: ▓▓▓▓░░░░░░ */
export function xpBar(progress: number, cells = 10): string {
  const filled = Math.round(Math.max(0, Math.min(1, progress)) * cells)
  return '▓'.repeat(filled) + '░'.repeat(cells - filled)
}

/** COCKPIT-RULE body lines for the LEVEL: block. Data only, no prose. */
export function formatArcadeRank(rank: ArcadeRank, totalBadges: number): string[] {
  const order: Rarity[] = ['cosmic', 'mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common']
  const mix = order
    .filter(r => rank.rarityCounts[r])
    .map(r => `${r.slice(0, 3).toUpperCase()} ${rank.rarityCounts[r]}`)
    .join(' · ')
  return [
    `RANK            ${rank.code} ${rank.name}`,
    `XP              ${rank.xp}`,
    `BAND            ${xpBar(rank.progress)} ${Math.round(rank.progress * 100)}%`,
    rank.nextName
      ? `NEXT            ${rank.nextName} IN ${rank.xpToNext} XP`
      : 'NEXT            MAX RANK HELD',
    `BADGES          ${rank.badgeCount}/${totalBadges}`,
    `MIX             ${mix || 'NONE YET'}`,
    'DECAY           NONE — RETURN IS REWARDED',
  ]
}
