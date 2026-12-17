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

// Matches the receipt written by mailReceipt(): "✉ Sent to Hitomi · 14:32"
const RECEIPT_RE = /^[ \t]*✉ Sent to [^\n]*$/gmu

// The raw rest of the command line after the first name word, so the
// writer's spacing and punctuation survive ("Dinner?" not "Dinner ?").
const afterName = (line: string, first: string): string => {
  const head = line.match(/^[ \t]*\/(?:e-?mail|mail)[ \t]+(?:to[ \t]+)?/i)
  const at = line.indexOf(first, head ? head[0].length : 0)
  return line.slice(at + first.length).trim()
}

export function parseMailCommand(text: string): MailCommand | null {
  if (!text) return null
  const m = text.match(COMMAND_RE)
  if (!m) return null
  const line = m[0]
  let to = m[1].trim().replace(/[.]+$/, '')
  let inline = (m[2] || '').trim()

  // "/email to Hitomi hello there" — keep only the first word as the
  // name when the second word starts lower-case (it's the message).
  // "/email to Hitomi. Dinner?" — a period closes the name.
  const parts = to.split(/[ \t]+/)
  if (parts.length === 2 && parts[0].length > 2 && parts[0].endsWith('.')) {
    to = parts[0].replace(/[.]+$/, '')
    inline = afterName(line, parts[0])
  } else if (parts.length === 2 && parts[1][0] === parts[1][0].toLowerCase()) {
    to = parts[0]
    inline = afterName(line, parts[0])
  }

  // A reused Log: mail already sent above a receipt line stays out of
  // the new mail. Only text after the latest receipt (that precedes the
  // command) is in scope for the body.
  const cmdAt = m.index ?? text.indexOf(line)
  let scope = text
  let receiptEnd = -1
  for (const r of text.matchAll(RECEIPT_RE)) {
    const end = (r.index ?? 0) + r[0].length
    if (end <= cmdAt) receiptEnd = end
  }
  if (receiptEnd >= 0) scope = text.slice(receiptEnd)

  // Body keeps the writer's order: the command line becomes its inline text
  const body = scope.replace(line, inline).replace(/\n{3,}/g, '\n\n').trim()
  return { to, body, line }
}

export function mailReceipt(to: string, at: Date = new Date()): string {
  const hh = String(at.getHours()).padStart(2, '0')
  const mm = String(at.getMinutes()).padStart(2, '0')
  return `✉ Sent to ${to} · ${hh}:${mm}`
}
