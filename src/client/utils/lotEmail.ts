/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser.
 *
 * Grammar (case-insensitive, one command per log):
 *   /email to Hitomi.              → recipient "Hitomi", body = rest of the log
 *   /email to Hitomi K. See you.   → recipient "Hitomi K", body "See you."
 *   /email to Hitomi: See you      → recipient "Hitomi", body "See you"
 *
 * The recipient ends at the first "." or ":" (or end of line).
 * Body = text after that terminator on the same line, plus every other
 * line of the log (the command line itself is removed).
 * Pure function — no stores, no DOM.
 */

export interface EmailCommand {
  to: string
  body: string
}

const CMD_RE = /(^|\n)[ \t]*\/email[ \t]+to[ \t]+([^\n.:]{2,60})[.:]?([^\n]*)/i

export function parseEmailCommand(text: string): EmailCommand | null {
  if (!text) return null
  const m = text.match(CMD_RE)
  if (!m) return null
  const to = m[2].trim()
  if (to.length < 2) return null
  const inline = (m[3] || '').trim()
  const start = (m.index || 0) + m[1].length
  const end = (m.index || 0) + m[0].length
  const rest = (text.slice(0, start) + text.slice(end))
    .split('\n')
    // strip LOT system echo lines (✉ sent receipts) from the body
    .filter((l) => !l.trim().startsWith('✉'))
    .join('\n')
    .trim()
  const body = [inline, rest].filter(Boolean).join('\n').trim()
  return { to, body }
}

/** Recipient name as a command writes it: "Hitomi T" */
export function emailRecipientName(firstName: string, lastName?: string | null): string {
  return [firstName, lastName ? lastName.charAt(0) : ''].filter(Boolean).join(' ')
}

/** Command line a cohort / community surface can drop into Log. */
export function buildEmailCommand(firstName: string, lastName?: string | null): string {
  return `/email to ${emailRecipientName(firstName, lastName)}.`
}

/** Same recipient? Case- and space-insensitive. */
export function sameRecipient(a: string, b: string): boolean {
  const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()
  return norm(a) === norm(b)
}

/** Context line for a letter: "cohort:82" → "via Cohort · 82% match". */
export function formatEmailSource(source?: string | null): string | null {
  if (!source) return null
  const m = source.match(/^cohort(?::(\d{1,3}))?$/)
  if (!m) return null
  return m[1] !== undefined ? `via Cohort · ${m[1]}% match` : 'via Cohort'
}
