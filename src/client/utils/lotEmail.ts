/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — pure parser for the Log command.
 *
 *   /email to Hitomi
 *   Message body on the following lines.
 *
 * Inline form is also accepted:  /email to Hitomi: message body
 * The command line is matched case-insensitively and may sit anywhere
 * in the log. Only text AFTER the command is the body — anything written
 * above it stays private in Log.
 */

export interface LotEmailCommand {
  to: string        // recipient query, e.g. "Hitomi" or "Hitomi K"
  body: string      // message body (trimmed)
  line: string      // the exact command line as typed
}

const COMMAND_RE = /^[ \t]*\/email[ \t]+to[ \t]+([^\n:]+?)[ \t]*(?::[ \t]*([^\n]*))?[ \t]*$/im

export function parseEmailCommand(text: string): LotEmailCommand | null {
  if (!text) return null
  const m = text.match(COMMAND_RE)
  if (!m) return null
  const to = m[1].replace(/[.,;!?]+$/, '').trim()
  if (!to) return null
  const inline = (m[2] || '').trim()
  // Only what follows the command is mail — text above it stays private Log.
  const rest = text.slice((m.index || 0) + m[0].length).trim()
  const body = [inline, rest].filter(Boolean).join('\n').trim()
  return { to, body, line: m[0] }
}

/** Build the Log draft for a reply / cohort email. */
export function buildEmailDraft(firstName: string | null | undefined, lastName?: string | null) {
  const name = [firstName, lastName ? lastName.charAt(0) : ''].filter(Boolean).join(' ').trim()
  return `/email to ${name || 'Unknown'}\n`
}

/** The marker that replaces the command after a successful send. */
export function sentMarker(name: string, time: string) {
  return `✉ Sent to ${name} · ${time}`
}
