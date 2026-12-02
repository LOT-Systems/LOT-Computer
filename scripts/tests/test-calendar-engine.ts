// Calendar engine logic test — run: npx tsx scripts/tests/test-calendar-engine.ts
import * as C from '../../src/client/utils/calendar'
let fails = 0
const eq = (name: string, a: any, b: any) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : `${JSON.stringify(a)} != ${JSON.stringify(b)}`) }
eq('parse 9', C.parseTimeInput('9'), '09:00')
eq('parse 930', C.parseTimeInput('930'), '09:30')
eq('parse 21.05', C.parseTimeInput('21.05'), '21:05')
eq('parse empty', C.parseTimeInput(' '), null)
eq('parse 2460 invalid', C.parseTimeInput('2460'), undefined)
eq('parse abc invalid', C.parseTimeInput('ab'), undefined)
eq('date valid', C.isValidDate('2026-02-29'), false)
eq('date valid2', C.isValidDate('2028-02-29'), true)
const rows: C.CalendarLogRow[] = [
  { id: 'a', event: 'calendar_entry', metadata: { date: '2026-12-02', time: '14:30', text: 'Sync', entryType: 'call' }, createdAt: '2026-12-01T00:00:00Z' },
  { id: 'b', event: 'calendar_entry', metadata: { date: '2026-12-02', text: 'Allday', entryType: 'task' }, createdAt: '2026-12-01T00:00:00Z' },
  { id: 'c', event: 'calendar_entry', metadata: { date: 'bad', text: 'x' }, createdAt: '2026-12-01T00:00:00Z' },
  { id: 'd', event: 'calendar_entry', metadata: { date: '2026-12-03', time: '08:00', text: 'Done one' }, createdAt: '2026-12-01T00:00:00Z' },
  { id: 's1', event: 'calendar_status', metadata: { entryId: 'd', status: 'done' }, createdAt: '2026-12-01T01:00:00Z' },
  { id: 's0', event: 'calendar_status', metadata: { entryId: 'd', status: 'open' }, createdAt: '2026-12-01T00:30:00Z' },
  { id: 'al', event: 'calendar_alert', metadata: { entryId: 'a', stage: 'T-15' }, createdAt: '2026-12-02T14:16:00Z' },
]
const f = C.foldCalendar(rows)
eq('fold count', f.entries.map(e => e.id), ['b', 'a', 'd'])
eq('latest status wins', f.entries.find(e => e.id === 'd')!.status, 'done')
eq('fired ledger', [...f.firedKeys], ['a:T-15'])
const t = (h: number, m: number) => new Date(2026, 11, 2, h, m).getTime()
eq('T-15 window', C.dueAlerts(f.entries, t(14, 20), new Set()).map(a => a.key), ['b:DAY', 'a:T-15'])
eq('T-15 deduped', C.dueAlerts(f.entries, t(14, 20), f.firedKeys).map(a => a.key), ['b:DAY'])
eq('T-0', C.dueAlerts(f.entries, t(14, 30), f.firedKeys).map(a => a.key), ['b:DAY', 'a:T-0'])
eq('T-0 grace end', C.dueAlerts(f.entries, t(15, 0), f.firedKeys).map(a => a.key), ['b:DAY', 'a:T-0'])
eq('stale skipped', C.dueAlerts(f.entries, t(15, 1), f.firedKeys).map(a => a.key), ['b:DAY'])
eq('before window', C.dueAlerts(f.entries, t(8, 0), new Set()).map(a => a.key), [])
eq('done no alert', C.dueAlerts(f.entries, new Date(2026, 11, 3, 8, 0).getTime(), new Set()).length, 0)
eq('DTG', C.formatDTG({ date: '2026-12-02', time: '14:30' }), '021430L DEC 26')
eq('DTG allday', C.formatDTG({ date: '2026-12-02', time: null }), '02 DEC 26')
eq('countdown', C.formatCountdown(t(14, 30), t(14, 16)), 'T-00:14')
eq('countdown over', C.formatCountdown(t(14, 30), t(14, 37)), 'T+00:07')
eq('countdown days', C.formatCountdown(t(14, 30) + 3 * 864e5, t(14, 30)), 'T-3D')
console.log(fails ? `FAILURES: ${fails}` : 'ALL GREEN'); process.exit(fails ? 1 : 0)
