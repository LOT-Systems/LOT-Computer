/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

export type MailCommand = { name: string; body: string }

// "/email to Hitomi. See you at 8."  or  "/email to Hitomi" + newline + body.
// The name ends at the first period, comma, colon or line break.
const MAIL_COMMAND = /^\s*\/email[ \t]+(?:to[ \t]+)?([^\n.,:]+)[.,:]?([\s\S]*)$/i

/** Reads a mail command from the start of a log entry, or null if there is none. */
export function parseMailCommand(text?: string | null): MailCommand | null {
  const match = (text || '').match(MAIL_COMMAND)
  if (!match) return null
  const name = match[1].trim().replace(/\s+/g, ' ')
  if (!name || /^to$/i.test(name)) return null
  return { name, body: match[2].trim() }
}

/**
 * The log entry after sending. It no longer starts with the command, so the
 * note itself records that the mail went out and cannot be sent twice.
 */
export const sentMailText = (name: string, body: string) =>
  `Emailed ${name}\n${body}`
