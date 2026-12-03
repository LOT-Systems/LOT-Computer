/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser (pure, no stores, no DOM).
 *
 *   /email to Hitomi
 *   Dinner Friday? 19:00.
 *
 * Also accepted:
 *   /email Hitomi: Dinner Friday?
 *   /mail to Hitomi Y.
 *
 * The command line may sit anywhere in the log. Everything else in the
 * log (minus the command line) is the body. A recipient is 1–2 words.
 */

export interface EmailDraft {
  to: string
  body: string
  commandLine: string
}

const COMMAND_RE = /^\s*\/(?:e-?mail|mail)(?:\s+(?:to\b\s*)?(.*))?$/i

export function parseEmailCommand(text: string): EmailDraft | null {
  if (!text) return null
  const lines = text.split('\n')
  const idx = lines.findIndex((l) => COMMAND_RE.test(l))
  if (idx === -1) return null

  const commandLine = lines[idx]
  const rest = (commandLine.match(COMMAND_RE)?.[1] || '').trim()

  // Split "Hitomi: hello" / "Hitomi — hello" / "Hitomi, hello"
  const sep = rest.search(/\s*[:,—–]\s*|\s+-\s+/)
  const namePart = sep > -1 ? rest.slice(0, sep) : rest
  const inlineBody = sep > -1 ? rest.slice(sep).replace(/^\s*[:,—–-]\s*/, '') : ''

  const to = namePart
    .replace(/^@/, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join(' ')
    .replace(/\.$/, '')

  const bodyLines = [inlineBody, ...lines.filter((_, i) => i !== idx)]
  const body = bodyLines.join('\n').replace(/^\s*\n+/, '').trim()

  return { to, body, commandLine }
}

/** Replace the command line with a sent receipt so the draft can't resend. */
export function markEmailSent(text: string, draft: EmailDraft, toName: string, time: string): string {
  return text.replace(draft.commandLine, `✉ Sent to ${toName} · ${time}`)
}
