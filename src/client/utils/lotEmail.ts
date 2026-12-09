/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser (pure, no stores / DOM).
 *
 *   /email to Hitomi. See you at the cohort dinner.
 *   /email to Hitomi Tanaka: Thursday works.
 *   /email Hitomi
 *   Multi-line body continues on the next lines.
 *
 * Recipient ends at the first "." ":" "," or end of line.
 * Body is everything after the recipient (same line + following lines).
 */

export interface LotEmailDraft {
  to: string
  body: string
}

const EMAIL_CMD = /(^|\s)\/email(?:\s+to)?\s+([^\n.:,]+)[.:,]?([\s\S]*)$/i

export function parseEmailCommand(text: string): LotEmailDraft | null {
  if (!text) return null
  const m = text.match(EMAIL_CMD)
  if (!m) return null
  const to = m[2].trim().replace(/^@/, '')
  if (!to || to.toLowerCase() === 'to') return null
  const body = m[3].replace(/^[ \t]+/, '').trim()
  return { to, body }
}
