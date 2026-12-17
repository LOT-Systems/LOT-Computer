/**
 * LOT® Mail parser checks — run: npx esr ./scripts/tests/test-lot-mail.ts
 */
import { parseMailCommand, mailReceipt } from '../../src/client/utils/lotMail.ts'

let fail = 0
const eq = (name: string, got: any, want: any) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}
const p = (t: string) => {
  const r = parseMailCommand(t)
  return r ? { to: r.to, body: r.body } : null
}

eq('directive: /email to Hitomi. + body', p('/email to Hitomi.\nDinner on Friday?'), { to: 'Hitomi', body: 'Dinner on Friday?' })
eq('body above command', p('Dinner on Friday?\n/email to Hitomi'), { to: 'Hitomi', body: 'Dinner on Friday?' })
eq('period closes name inline', p('/email to Hitomi. Dinner?'), { to: 'Hitomi', body: 'Dinner?' })
eq('full name + colon', p('/email to Hitomi Sato: hi'), { to: 'Hitomi Sato', body: 'hi' })
eq('initial', p('/email to Hitomi S.\nhi'), { to: 'Hitomi S', body: 'hi' })
eq('no "to", lowercase message', p('/email Hitomi hello there'), { to: 'Hitomi', body: 'hello there' })
eq('/mail alias', p('/mail to Kuzya\nmeow'), { to: 'Kuzya', body: 'meow' })
eq('no body yet', p('/email to Hitomi'), { to: 'Hitomi', body: '' })
eq('receipt never resends', p(`${mailReceipt('Hitomi')}\nold text`), null)
eq('reused log: only text after receipt', p(`old mail\n${mailReceipt('Hitomi')}\nnew mail\n/email to Kuzya`), { to: 'Kuzya', body: 'new mail' })
eq('/emailer is not a command', p('/emailer Hitomi'), null)
eq('mid-line /email is not a command', p('see /email to Hitomi'), null)
eq('name inside keyword', p('/email to ail hi'), { to: 'ail', body: 'hi' })
eq('receipt format', /^✉ Sent to Hitomi · \d\d:\d\d$/.test(mailReceipt('Hitomi')), true)

console.log(fail ? `\n${fail} FAILED` : '\nALL PASS')
process.exit(fail ? 1 : 0)
