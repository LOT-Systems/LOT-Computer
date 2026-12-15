/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — command parser (pure, no DOM, no stores).
 *
 * Grammar, typed anywhere in a Log entry:
 *
 *   /email to Hitomi
 *   Message body on the following lines…
 *
 *   /email to Hitomi: one-line message
 *   /email Hitomi — message           ("to" is optional)
 *
 * The recipient is a first name, "First Last", or @name. The body is
 * everything after the colon / dash on the command line plus every
 * line that follows it. Text above the command stays a private log.
 */

export interface EmailCommand {
  to: string
  body: string
  /** Index of the command line's first character in the source text. */
  start: number
  /** The literal command line, so callers can rewrite it after sending. */
  line: string
  /** Body text that sat on the command line itself (after ":" / "—"). */
  inline: string
}

const CMD_RE = /(^|\n)[ \t]*\/(?:email|mail)[ \t]+(?:to[ \t]+)?@?([^\n:—–]+?)(?:[ \t]*(?::|—|–|[ \t]-[ \t])[ \t]*([^\n]*))?[ \t]*(?=\n|$)/i

export function parseEmailCommand(text: string): EmailCommand | null {
  if (!text) return null
  const m = CMD_RE.exec(text)
  if (!m) return null
  const to = m[2].trim().replace(/[.,!?]+$/, '')
  if (!to || to.length > 80) return null
  const start = m.index + m[1].length
  const line = text.slice(start, m.index + m[0].length)
  const inline = (m[3] || '').trim()
  const following = text.slice(m.index + m[0].length).replace(/^\n/, '')
  const body = [inline, following].filter((x) => x.trim()).join('\n').trim()
  return { to, body, start, line, inline }
}

/** Replace the command line with a permanent "sent" stamp so it never re-sends. */
export function stampEmailSent(text: string, cmd: EmailCommand, toName: string, time: string): string {
  const stamp = `✉ to ${toName} · sent ${time}` + (cmd.inline ? `\n${cmd.inline}` : '')
  return text.slice(0, cmd.start) + stamp + text.slice(cmd.start + cmd.line.length)
}
