/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { JOURNEY_MONTHS } from '#shared/utils/journey'

/**
 * How the demo profile opens, month by month. Each chapter opens the section
 * that shares its subject: Care opens the biofield, Mirror the archetype.
 * Month 0 is the first day.
 */
const SECTIONS = {
  memory: { month: 1, name: 'Memory' },
  weather: { month: 2, name: 'Weather and Sound' },
  emotions: { month: 3, name: 'Emotional patterns' },
  biofield: { month: 4, name: 'Biofield State' },
  values: { month: 5, name: 'Core values' },
  archetype: { month: 6, name: 'Soul archetype' },
  story: { month: 7, name: 'Memory Story' },
  station: { month: 8, name: 'Weather Station' },
  cohort: { month: 9, name: 'Cohort and traits' },
  citizen: { month: 10, name: 'Citizen Index' },
  indexes: { month: 11, name: 'Indexes' },
  portrait: { month: 12, name: 'the full system' },
}

export type ProfileSection = keyof typeof SECTIONS

export const isSectionOpen = (section: ProfileSection, month: number) =>
  SECTIONS[section].month <= month

export const getOpenedName = (month: number): string | null =>
  Object.values(SECTIONS).find((section) => section.month === month)?.name ?? null

/** Same steps as the System tab's layout density: open on day one, an instrument at the end. */
export function getMonthGap(month: number): string {
  if (month >= JOURNEY_MONTHS) return 'gap-y-0'
  if (month >= 11) return 'gap-y-4'
  if (month >= 8) return 'gap-y-8'
  if (month >= 5) return 'gap-y-16'
  return 'gap-y-24'
}

/** "/u/machiavelli?month=3" opens on month three. Without it, the finished year. */
export function getDemoMonth(): number {
  const value = new URLSearchParams(window.location.search).get('month')
  if (!value || !/^\d+$/.test(value)) return JOURNEY_MONTHS
  return Math.min(Number(value), JOURNEY_MONTHS)
}

export function setDemoMonth(month: number): void {
  const url = new URL(window.location.href)
  if (month === JOURNEY_MONTHS) url.searchParams.delete('month')
  else url.searchParams.set('month', String(month))
  window.history.replaceState(window.history.state, '', url)
}
