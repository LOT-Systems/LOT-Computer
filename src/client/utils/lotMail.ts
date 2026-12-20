/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — Log command parser (pure, no stores / DOM).
 *
 *   Dinner Friday? The place by the river.
 *   /email to Hitomi.
 *
 * The command line names the recipient; every other line of the log is the
 * body. "/mail to …" is accepted as an alias. Recipient is one or two words
 * (first name, optionally last name) and stops at punctuation or newline.
 */

export interface LotMailDraft {
  to: string
  body: string
  commandLine: string
}

const COMMAND_RE =
  /(^|\n)[ \t]*\/e?mail[ \t]+to[ \t]+([\p{L}\p{N}'\-]+(?:[ \t]+[\p{L}\p{N}'\-]+)?)[ \t]*[.!,:;]?[ \t]*(?=\n|$)/iu

export function parseEmailCommand(text: string): LotMailDraft | null {
  if (!text) return null
  const m = text.match(COMMAND_RE)
  if (!m) return null
  const commandLine = m[0].replace(/^\n/, '')
  const to = m[2].trim()
  const body = text
    .replace(m[0], m[1])
    .replace(/✉️?[^\n]*\n?/g, '') // strip earlier "✉ Sent" receipts
    .trim()
  return { to, body, commandLine }
}

/** Replace the command line with a receipt so the mail cannot re-send. */
export function stampMailReceipt(text: string, draft: LotMailDraft, receiverName: string, time: string): string {
  return text.replace(draft.commandLine, `✉ Sent to ${receiverName} · ${time}`)
}
