/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser
 *
 * Syntax (case-insensitive, anywhere in the log):
 *
 *   /email to Hitomi.
 *   Coffee on Thursday?
 *
 *   /email to Hitomi K: coffee on Thursday?
 *   /mail to Hitomi — coffee on Thursday?
 *
 * Recipient = one or two name words after "to". The body is every other
 * line of the log plus any text that follows the recipient on the command
 * line. Pure module: no stores, no DOM.
 */

export interface EmailCommand {
  /** Recipient as typed: "Hitomi" or "Hitomi K" */
  to: string
  /** Message body with the command removed */
  body: string
  /** Exact command line matched, used to mark the log as sent */
  commandLine: string
}

export const EMAIL_SENT_MARK = '✉'

const NAME = "[\\p{L}][\\p{L}'’-]*"
const COMMAND_RE = new RegExp(
  `(^|\\s)\\/(?:e-?mail|mail)\\s+to\\s+(${NAME}(?:\\s+${NAME}\\.?)?)\\s*([.:,;!—–-]+)?[ \\t]*([^\\n]*)`,
  'iu'
)

export function parseEmailCommand(text: string): EmailCommand | null {
  if (!text) return null
  const m = COMMAND_RE.exec(text)
  if (!m) return null

  let to = m[2].trim()
  let inline = (m[4] || '').trim()
  // "Hitomi Coffee on Thursday" — second word is not a surname when no
  // separator was given and more words follow. Keep only the first word.
  if (!m[3] && inline && to.includes(' ')) {
    const [first, ...rest] = to.split(/\s+/)
    inline = `${rest.join(' ')} ${inline}`.trim()
    to = first
  }
  to = to.replace(/\.$/, '')

  const start = m.index + m[1].length
  const end = m.index + m[0].length
  const before = text.slice(0, start)
  const after = text.slice(end)
  const body = [before.trim(), inline, after.trim()]
    .filter(Boolean)
    .join('\n')
    .trim()

  return { to, body, commandLine: text.slice(start, end) }
}

/**
 * After a successful send, swap "/email" for "✉" so the log keeps a
 * human-readable record and the command can never fire twice.
 */
export function markEmailSent(text: string, cmd: EmailCommand): string {
  const marked = cmd.commandLine.replace(/^\/(?:e-?mail|mail)/i, EMAIL_SENT_MARK)
  return text.replace(cmd.commandLine, marked)
}
