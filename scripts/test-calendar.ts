// Calendar core sanity suite — run: TZ=America/New_York npx tsx scripts/test-calendar.ts
import * as c from '../src/shared/utils/calendar.ts'
import assert from 'node:assert/strict'
let n=0; const t=(name:string,f:()=>void)=>{f();n++;console.log('PASS',name)}
t('dates',()=>{assert.ok(c.isValidCalendarDate('2026-12-17'));assert.ok(!c.isValidCalendarDate('2026-02-30'));assert.ok(c.isValidCalendarDate('2028-02-29'));assert.ok(!c.isValidCalendarDate('2026-13-01'));assert.ok(!c.isValidCalendarDate(5))})
t('times',()=>{assert.ok(c.isValidCalendarTime('23:59'));assert.ok(!c.isValidCalendarTime('24:00'));assert.ok(!c.isValidCalendarTime('9:30'))})
t('normalize',()=>{assert.equal(c.normalizeCalendarTime(''),null);assert.equal(c.normalizeCalendarTime('9'),'09:00');assert.equal(c.normalizeCalendarTime('930'),'09:30');assert.equal(c.normalizeCalendarTime('1430'),'14:30');assert.equal(c.normalizeCalendarTime('14.30'),'14:30');assert.equal(c.normalizeCalendarTime('2460'),undefined);assert.equal(c.normalizeCalendarTime('ab'),undefined)})
t('mil',()=>{assert.equal(c.milTime('14:30'),'1430');assert.equal(c.milTime(null),'ALL-DAY');assert.equal(c.milDate('2026-12-07'),'07 DEC 2026')})
t('countdown',()=>{assert.equal(c.countdown(3_723_000,0),'T-01:02:03');assert.equal(c.countdown(0,61_000),'T+00:01:01')})
const E=(o:Partial<c.CalendarEntry>):c.CalendarEntry=>({id:'a',date:'2026-12-17',time:'14:30',text:'x',entryType:'call',status:'open',alerts:[],createdAt:'2026-01-01T00:00:00Z',...o})
const at=(h:number,m:number,d=17)=>new Date(2026,11,d,h,m).getTime()
const none=()=>false
t('due T-15',()=>{assert.deepEqual(c.dueAlerts([E({})],at(14,20),none).map(x=>x.stage),['T-15']);assert.equal(c.dueAlerts([E({})],at(14,14),none).length,0)})
t('due T-0 + window',()=>{assert.deepEqual(c.dueAlerts([E({})],at(14,30),none).map(x=>x.stage),['T-0']);assert.deepEqual(c.dueAlerts([E({})],at(14,59),none).map(x=>x.stage),['T-0']);assert.equal(c.dueAlerts([E({})],at(15,0),none).length,0)})
t('due D-0',()=>{assert.equal(c.dueAlerts([E({time:null})],at(7,59),none).length,0);assert.deepEqual(c.dueAlerts([E({time:null})],at(8,0),none).map(x=>x.stage),['D-0']);assert.equal(c.dueAlerts([E({time:null})],at(0,1,18),none).length,0)})
t('seen + status',()=>{assert.equal(c.dueAlerts([E({})],at(14,30),(i,s)=>s==='T-0').length,0);assert.equal(c.dueAlerts([E({status:'done'})],at(14,30),none).length,0)})
t('upcoming',()=>{assert.ok(c.isUpcoming(E({}),at(14,59)));assert.ok(!c.isUpcoming(E({}),at(15,0)));assert.ok(c.isUpcoming(E({time:null}),at(23,59)));assert.ok(!c.isUpcoming(E({status:'cancelled'}),at(1,0)))})
t('sort',()=>{const s=[E({id:'1',time:'10:00'}),E({id:'2',time:null}),E({id:'3',date:'2026-12-16',time:'23:00'})].sort(c.sortEntries).map(e=>e.id);assert.deepEqual(s,['3','2','1'])})
t('fromLog legacy',()=>{const e=c.entryFromLog({id:'z',text:'[SCHEDULE] note: hi',metadata:{date:'2026-12-20',text:'hi',entryType:'task'},createdAt:new Date()});assert.equal(e!.status,'open');assert.equal(e!.time,null);assert.equal(e!.entryType,'task');assert.equal(c.entryFromLog({id:'q',metadata:{date:'bad'},createdAt:new Date()}),null)})
t('alert text',()=>{assert.equal(c.alertLogText(E({text:'Dentist'}),'T-15'),'[CAL//ALERT] T-15 CALL: Dentist — 1430 17 DEC 2026')})
console.log(`${n} suites passed`)
