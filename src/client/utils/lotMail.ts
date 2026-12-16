/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — command parser (pure, no stores, no DOM).
 *
 *   /email to Hitomi
 *   Dinner on Friday?
 *
 * The command line names the recipient; everything else in the log
 * (text after the name on the same line, plus every other line) is
 * the message body. "/mail" is accepted as a short alias, "to" is
 * optional, and a trailing ":" or "," after the name is ignored.
 *
 * After sending, the command line is rewritten to a receipt
 * ("✉ Sent to Hitomi · 14:32") so the parser no longer matches and
 * the mail can never be sent twice from the same log.
 */

export interface MailCommand {
  to: string
  body: string
  /** The exact command line, used to rewrite it into a receipt */
  line: string
}

// Name = 1–2 words of letters (any script), apostrophes, hyphens, dots
const COMMAND_RE =
  /^[ \t]*\/(?:e-?mail|mail)[ \t]+(?:to[ \t]+)?([\p{L}][\p{L}'’.-]*(?:[ \t]+[\p{L}][\p{L}'’.-]*)?)[ \t]*[:,—-]?[ \t]*(.*)$/imu

export function parseMailCommand(text: string): MailCommand | null {
  if (!text) return null
  const m = text.match(COMMAND_RE)
  if (!m) return null
  const line = m[0]
  let to = m[1].trim().replace(/[.]+$/, '')
  let inline = (m[2] || '').trim()

  // "/email to Hitomi hello there" — keep only the first word as the
  // name when the second word starts lower-case (it's the message).
  const parts = to.split(/[ \t]+/)
  if (parts.length === 2 && parts[1][0] === parts[1][0].toLowerCase()) {
    to = parts[0]
    inline = `${parts[1]} ${inline}`.trim()
  }

  // Body keeps the writer's order: the command line becomes its inline text
  const body = text.replace(line, inline).replace(/\n{3,}/g, '\n\n').trim()
  return { to, body, line }
}

export function mailReceipt(to: string, at: Date = new Date()): string {
  const hh = String(at.getHours()).padStart(2, '0')
  const mm = String(at.getMinutes()).padStart(2, '0')
  return `✉ Sent to ${to} · ${hh}:${mm}`
}
