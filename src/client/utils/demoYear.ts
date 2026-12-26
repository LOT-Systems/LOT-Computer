/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { MONTHS_IN_YEAR } from '#shared/constants/usership-year'

/**
 * How the demo OS page fills up, one section a month. Each section shares its
 * month's subject in USERSHIP_MONTHS. Month 0 is the first day.
 */
const SECTIONS = {
  sound: { month: 2, name: 'Sound' },
  weather: { month: 3, name: 'Weather' },
  biofield: { month: 4, name: 'Biofield State' },
  emotions: { month: 5, name: 'Emotional patterns' },
  values: { month: 6, name: 'Core values' },
  story: { month: 7, name: 'Memory Story' },
  cohort: { month: 8, name: 'Cohort and traits' },
  station: { month: 9, name: 'Weather Station' },
  indexes: { month: 10, name: 'Indexes' },
  strength: { month: 11, name: 'Pattern strength' },
  portrait: { month: 12, name: 'Archetype, Citizen Index and Wallet' },
}

export type ProfileSection = keyof typeof SECTIONS

export const isSectionOpen = (section: ProfileSection, month: number): boolean =>
  SECTIONS[section].month <= month

export const getSectionOpenedIn = (month: number): string | null =>
  Object.values(SECTIONS).find((s) => s.month === month)?.name ?? null

/** /u/machiavelli?month=3 opens on month three; without it, the finished year. */
export function getDemoMonth(search = window.location.search): number {
  const value = new URLSearchParams(search).get('month')
  if (!value || !/^\d+$/.test(value)) return MONTHS_IN_YEAR
  return Math.min(Number(value), MONTHS_IN_YEAR)
}

/** Keeps the address shareable without filling the browser history. */
export function setDemoMonth(month: number): void {
  const url = new URL(window.location.href)
  if (month === MONTHS_IN_YEAR) url.searchParams.delete('month')
  else url.searchParams.set('month', String(month))
  window.history.replaceState(window.history.state, '', url)
}
