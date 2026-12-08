/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser (pure, no DOM).
 *
 *   /email to Hitomi
 *   Good morning. The tea ceremony is Saturday.
 *
 * The command line names the recipient; the lines AFTER it are the
 * message body. Anything above the command stays private in the Log.
 * "to" is optional ("/email Hitomi" works too).
 */

export interface LotEmailDraft {
  /** Recipient as typed, e.g. "Hitomi" or "Hitomi K" */
  to: string
  /** Message body — the log text without the command line */
  body: string
  /** The exact command line, so it can be replaced after sending */
  commandLine: string
}

const COMMAND_RE = /^[ \t]*\/email(?:[ \t]+to)?[ \t]+([^\n]+?)[ \t]*$/im

export function parseLotEmailCommand(text: string): LotEmailDraft | null {
  if (!text) return null
  const m = text.match(COMMAND_RE)
  if (!m) return null
  const to = m[1].replace(/[.,;:!?]+$/g, '').trim()
  if (!to || to.toLowerCase() === 'to') return null
  const commandLine = m[0]
  const body = text.slice((m.index ?? 0) + commandLine.length).trim()
  return { to, body, commandLine }
}

export function lotEmailDisplayName(p: {
  firstName: string | null
  lastName: string | null
}): string {
  const first = p.firstName || 'Unknown'
  const initial = p.lastName ? ` ${p.lastName.charAt(0)}.` : ''
  return `${first}${initial}`
}

/** First non-empty line, used as the subject in Sync lists. */
export function lotEmailSubject(body: string, max = 60): string {
  const line = (body.split('\n').find((l) => l.trim()) || '').trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}
