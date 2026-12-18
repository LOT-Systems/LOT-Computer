/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — command parser.
 *
 * Grammar (first line of a Log entry):
 *   /email to <Name>            body on following lines
 *   /email to <Name>: <body>    inline body (may continue on following lines)
 *   /mail  to <Name> ...        alias
 *
 * <Name> is a first name, optionally followed by a last name or last
 * initial ("Hitomi", "Hitomi K", "Hitomi K."). Pure: no DOM, no stores.
 */

export const MAIL_MAX_LENGTH = 2000

export interface MailCommand {
  to: string
  body: string
}

const HEAD_RE = /^\s*\/(?:e-?mail|mail)\s+to\s+([^\n:]+?)\s*(?::\s*(.*))?$/i

export function parseMailCommand(text: string | null | undefined): MailCommand | null {
  if (!text) return null
  const [firstLine, ...rest] = text.split('\n')
  const m = HEAD_RE.exec(firstLine)
  if (!m) return null
  const to = m[1].replace(/[.,;!?]+$/, '').trim()
  if (!to || to.split(/\s+/).length > 3) return null
  const inline = (m[2] || '').trim()
  const body = [inline, rest.join('\n')].filter(Boolean).join('\n').trim()
  return { to, body: body.slice(0, MAIL_MAX_LENGTH) }
}

/** Split "Hitomi K." → { first: 'hitomi', last: 'k' } (lower-case, no dots). */
export function splitRecipientName(to: string): { first: string; last: string | null } {
  const parts = to.toLowerCase().replace(/\./g, '').split(/\s+/).filter(Boolean)
  return { first: parts[0] || '', last: parts.slice(1).join(' ') || null }
}
