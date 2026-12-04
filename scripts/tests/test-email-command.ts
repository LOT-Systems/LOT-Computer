/**
 * LOT® Email — Log command parser checks.
 * Run: npx esr ./scripts/tests/test-email-command.ts
 */
import { parseEmailCommand, markEmailSent } from '../../src/client/utils/emailCommand.ts'

let failed = 0
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}

eq('directive form', parseEmailCommand('/email to Hitomi.\nCoffee on Thursday?'),
  { to: 'Hitomi', body: 'Coffee on Thursday?', commandLine: '/email to Hitomi.' })
eq('inline colon + initial', parseEmailCommand('/email to Hitomi K: coffee?')?.to, 'Hitomi K')
eq('inline colon body', parseEmailCommand('/email to Hitomi K: coffee?')?.body, 'coffee?')
eq('/mail + em dash', parseEmailCommand('/mail to Hitomi — quick one')?.body, 'quick one')
eq('no separator keeps first word', parseEmailCommand('/email to Hitomi coffee later')?.to, 'Hitomi')
eq('no separator body', parseEmailCommand('/email to Hitomi coffee later')?.body, 'coffee later')
eq('mid-log command', parseEmailCommand('notes\n/email to Hitomi.\nsee you')?.body, 'notes\nsee you')
eq('unicode name', parseEmailCommand('/email to Хитоми.\nпривет')?.to, 'Хитоми')
eq('case-insensitive', parseEmailCommand('/EMAIL TO hitomi.\nhi')?.to, 'hitomi')
eq('no false positive /emailx', parseEmailCommand('/emailx to Hitomi'), null)
eq('url is not a command', parseEmailCommand('see https://x.com/email to Hitomi'), null)
eq('plain text', parseEmailCommand('just a log'), null)
const src = '/email to Hitomi.\nhey'
const cmd = parseEmailCommand(src)!
eq('mark sent', markEmailSent(src, cmd), '✉ to Hitomi.\nhey')
eq('mark disarms', parseEmailCommand(markEmailSent(src, cmd)), null)

console.log(failed ? `\n${failed} FAILED` : '\nALL GREEN')
process.exit(failed ? 1 : 0)
