/**
 * LOT® Email — parser checks. Run: npx esr ./scripts/tests/test-email-command.ts
 */
import { parseEmailCommand, markEmailSent } from '../../src/client/utils/emailCommand.ts'

let failed = 0
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}

eq('basic', parseEmailCommand('/email to Hitomi\nDinner Friday?'), { to: 'Hitomi', body: 'Dinner Friday?', commandLine: '/email to Hitomi' })
eq('inline colon', parseEmailCommand('/email Hitomi: hi')?.body, 'hi')
eq('inline dash', parseEmailCommand('/email to Hitomi — quick one')?.body, 'quick one')
eq('mid-log /mail + last initial', parseEmailCommand('notes\n/mail to Hitomi Y.\nsee you'), { to: 'Hitomi Y', body: 'notes\nsee you', commandLine: '/mail to Hitomi Y.' })
eq('bare /email to', parseEmailCommand('/email to')?.to, '')
eq('name starting with To', parseEmailCommand('/email Tom')?.to, 'Tom')
eq('no false positive', parseEmailCommand('/emailx to Hitomi'), null)
eq('plain text', parseEmailCommand('just a log'), null)
const d = parseEmailCommand('/email to Hitomi\nhey')!
eq('receipt', markEmailSent('/email to Hitomi\nhey', d, 'Hitomi Y.', '14:32'), '✉ Sent to Hitomi Y. · 14:32\nhey')
eq('receipt disarms', parseEmailCommand(markEmailSent('/email to Hitomi\nhey', d, 'Hitomi Y.', '14:32')), null)

console.log(failed ? `\n${failed} FAILED` : '\nALL GREEN')
process.exit(failed ? 1 : 0)
