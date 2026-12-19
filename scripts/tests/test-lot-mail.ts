/**
 * LOT® Mail parser tests — run: npx esr ./scripts/tests/test-lot-mail.ts
 */
import assert from 'node:assert/strict'
import { parseLotMailCommand, matchLotMailRecipients, formatLotMailName } from '../../src/shared/utils/lot-mail.ts'

const cases: [string, { to: string; body: string } | null][] = [
  ['/email to Hitomi.', { to: 'Hitomi', body: '' }],
  ['/email to Hitomi.\nHello from LOT.', { to: 'Hitomi', body: 'Hello from LOT.' }],
  ['Morning log\n/email to Hitomi T: see you at 7', { to: 'Hitomi T', body: 'see you at 7' }],
  ['/mail to Hitomi Takahashi — dinner?', { to: 'Hitomi Takahashi', body: 'dinner?' }],
  ['/EMAIL TO hitomi\nline 1\nline 2', { to: 'hitomi', body: 'line 1\nline 2' }],
  ['/email to ', null],
  ['email to Hitomi', null],
  ['just a log /emails to x', null],
]
for (const [input, expected] of cases) {
  assert.deepEqual(parseLotMailCommand(input), expected, JSON.stringify(input))
}

const users = [
  { id: '1', firstName: 'Hitomi', lastName: 'Takahashi' },
  { id: '2', firstName: 'Hitomi', lastName: 'Sato' },
  { id: '3', firstName: 'Vadim', lastName: 'M' },
]
assert.equal(matchLotMailRecipients('hitomi', users).length, 2)
assert.deepEqual(matchLotMailRecipients('Hitomi T', users).map((u) => u.id), ['1'])
assert.deepEqual(matchLotMailRecipients('Hitomi T.', users).map((u) => u.id), ['1'])
assert.deepEqual(matchLotMailRecipients('Hitomi Sato', users).map((u) => u.id), ['2'])
assert.equal(matchLotMailRecipients('Kuzya', users).length, 0)
assert.equal(formatLotMailName(users[0]), 'Hitomi T.')
// Round trip: inbox name → reply command → unique match
const reply = parseLotMailCommand(`/email to ${formatLotMailName(users[1])}\nhi`)!
assert.deepEqual(matchLotMailRecipients(reply.to, users).map((u) => u.id), ['2'])
console.log(`LOT Mail: ${cases.length + 8} assertions passed`)
