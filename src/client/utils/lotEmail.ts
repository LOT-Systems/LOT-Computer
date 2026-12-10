/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Email — Log command parser (pure, no DOM / stores).
 *
 *   /email to Hitomi.
 *   Subject: Tea on Sunday          ← optional
 *   Are you free after the walk?
 *
 * Grammar:
 *   - The command line is `/email to <Name>` followed by `.`, `:`, `,`
 *     or end-of-line. <Name> may be a first name, or first + last name
 *     / last initial ("Hitomi T", "Hitomi Tanaka").
 *   - Anything after the terminator on the same line starts the body.
 *   - Body = text after the command. If nothing follows, the text
 *     written *before* the command is used, so you can write first and
 *     address last.
 *   - An optional first body line `Subject: …` becomes the subject.
 */

export interface ParsedEmailCommand {
  to: string
  subject: string | null
  body: string
}

const COMMAND_RE = /(^|\n)[ \t]*\/email[ \t]+to[ \t]+([^\n.:,;!?]{2,60})[.:,;!?]?[ \t]*([^\n]*)/i

export function parseEmailCommand(text: string): ParsedEmailCommand | null {
  if (!text) return null
  const m = COMMAND_RE.exec(text)
  if (!m) return null

  const to = m[2].replace(/\s+/g, ' ').trim()
  if (to.length < 2) return null

  const start = m.index + m[1].length
  const end = m.index + m[0].length
  const sameLine = m[3].trim()
  const before = text.slice(0, start).trim()
  const after = [sameLine, text.slice(end).replace(/^\n/, '')]
    .filter(Boolean)
    .join('\n')
    .trim()

  let body = after || before
  let subject: string | null = null
  const subj = /^subject:[ \t]*(.+)(\n|$)/i.exec(body)
  if (subj) {
    subject = subj[1].trim().slice(0, 160) || null
    body = body.slice(subj[0].length).trim()
  }

  return { to, subject, body }
}

/** Stable signature so the same draft is never sent twice. */
export function emailSignature(p: ParsedEmailCommand): string {
  return `${p.to.toLowerCase()}|${p.subject || ''}|${p.body}`
}

export function formatPersonName(p?: { firstName: string | null; lastName: string | null } | null): string {
  if (!p) return 'Unknown'
  return `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Unknown'
}
