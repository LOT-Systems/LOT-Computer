const p = require(process.argv[2] || './pp.cjs'); let f = 0
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) f++ }
const D = '2026-12-13'
let r = p.composePagerPulse({ localHour: 8, localDate: D })
ok(r && r.text === 'Coffee time!' && r.key === 'morning:' + D, 'morning -> Coffee time!')
ok(p.composePagerPulse({ localHour: 8, localDate: D, sentKeys: [r.key] }) === null, 'slot fires once per day')
ok(p.composePagerPulse({ localHour: 3, localDate: D }) === null, 'night is silent')
r = p.composePagerPulse({ localHour: 3, localDate: D, telemetry: { gasKOhm: 5 } })
ok(r === null, 'no air alert at night')
r = p.composePagerPulse({ localHour: 8, localDate: D, telemetry: { gasKOhm: 5 } })
ok(r && r.kind === 'air', 'heavy air outranks rhythm')
r = p.composePagerPulse({ localHour: 13, localDate: D, telemetry: { humidity: 22 } })
ok(r && r.text === 'Dry air. Drink water.', 'dry air line')
for (const s of p.PULSE_RHYTHM) ok(s.text.length <= 48, 'len<=48: ' + s.text)
const c = p.localClock('America/Los_Angeles', new Date('2026-12-13T16:30:00Z'))
ok(c.localHour === 8 && c.localDate === D, 'LA clock 16:30Z -> 08 local')
ok(p.localClock('Not/AZone', new Date('2026-12-13T16:30:00Z')).localHour === 16, 'bad tz -> UTC')
ok(p.prunePulseKeys(['morning:2026-12-11', 'morning:2026-12-12', 'midday:2026-12-13'], D).length === 2, 'prune keeps today+yesterday')
console.log(f ? 'RED' : 'GREEN', f); process.exit(f ? 1 : 0)
