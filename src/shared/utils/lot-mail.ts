/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Mail — pure helpers shared by client (Log composer) and server.
 *
 * Grammar (case-insensitive, one command per log):
 *
 *   /email to Hitomi.
 *   Body lines follow on the next lines…
 *
 *   /email to Hitomi T: short body on the same line
 *   /mail to Hitomi Takahashi — body
 *
 * The recipient is a member's first name, optionally followed by a last
 * name or last initial. Trailing punctuation (". , : ; — -") is ignored.
 */

export const LOT_MAIL_MAX_LENGTH = 2000

export interface LotMailDraft {
  to: string // recipient name as typed, cleaned
  body: string // message body (may be empty while composing)
}

const COMMAND_RE = /(^|\n)[ \t]*\/e?mail[ \t]+to[ \t]+([^\n]*)/i

/**
 * Parse a Log text for a LOT® Mail draft. Returns null when no
 * "/email to <name>" command is present or the name is empty.
 */
export function parseLotMailCommand(text: string): LotMailDraft | null {
  if (!text) return null
  const m = COMMAND_RE.exec(text)
  if (!m) return null

  const line = m[2]
  // Split "Name: inline body" / "Name — inline body" / "Name. "
  const split = /^([^:.,;—–\n]+?)\s*(?:[:.,;—–]|\s-\s)\s*(.*)$/.exec(line)
  let name = (split ? split[1] : line).trim()
  const inline = split ? split[2].trim() : ''
  name = name.replace(/[\s.,:;!?—–-]+$/g, '').trim()
  // Max 3 tokens for a name — anything else is the body on the same line
  if (!name) return null
  const tokens = name.split(/\s+/)
  let extra = ''
  if (tokens.length > 3) {
    extra = tokens.slice(3).join(' ')
    name = tokens.slice(0, 3).join(' ')
  }

  const after = text.slice(m.index + m[0].length).replace(/^\n/, '')
  const body = [extra, inline, after]
    .filter((s) => s && s.trim())
    .join('\n')
    .trim()
    .slice(0, LOT_MAIL_MAX_LENGTH)

  return { to: name, body }
}

export interface LotMailNameCandidate {
  id: string
  firstName: string | null
  lastName: string | null
}

/**
 * Narrow candidates (already matched on first name) by the remaining
 * tokens, which are compared against the last name prefix.
 */
export function matchLotMailRecipients<T extends LotMailNameCandidate>(
  query: string,
  candidates: T[]
): T[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []
  const [first, ...rest] = tokens
  const lastQuery = rest.join(' ').replace(/\.$/, '')
  return candidates.filter((c) => {
    if ((c.firstName || '').trim().toLowerCase() !== first) return false
    if (!lastQuery) return true
    return (c.lastName || '').trim().toLowerCase().startsWith(lastQuery)
  })
}

export function formatLotMailName(u: { firstName: string | null; lastName: string | null }): string {
  const first = (u.firstName || '').trim()
  const lastInitial = (u.lastName || '').trim().charAt(0)
  return [first, lastInitial ? `${lastInitial}.` : ''].filter(Boolean).join(' ') || 'Member'
}
