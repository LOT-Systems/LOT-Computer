/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail command
 *
 *   /email to Hitomi. Tea on Friday?
 *
 * The name ends at the first . , : or line break; the rest is the message.
 * Anything written above the command stays in the log as an ordinary note.
 */

const MAIL_COMMAND = /^[ \t]*\/email[ \t]+to[ \t]+([^.,:\n]+)[.,:]?([\s\S]*)$/im

export type MailDraft = {
  /** The exact command text, so it can be swapped out once sent */
  raw: string
  to: string
  body: string
}

export function parseMailDraft(text: string): MailDraft | null {
  const match = text.match(MAIL_COMMAND)
  if (!match) return null
  const to = match[1].trim().replace(/\s+/g, ' ')
  if (!to) return null
  return { raw: match[0], to, body: match[2].trim() }
}

/** True for any line that starts with "/email", even an unfinished command */
export const isMailCommand = (text: string): boolean =>
  /^[ \t]*\/email\b/im.test(text)
