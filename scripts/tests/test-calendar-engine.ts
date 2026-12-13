/**
 * Calendar engine checks — pure logic in src/client/utils/calendar.ts
 * Run: npm run test:calendar
 */
import assert from 'node:assert/strict'
import dayjs from '#client/utils/dayjs'
import * as C from '#client/utils/calendar'
let n=0; const t=(name:string,f:()=>void)=>{f();n++;console.log('PASS',name)}
const mk=(id:string,date:string,time:string|null,text='x',type='task')=>({id,event:'calendar_entry',metadata:{date,time,text,entryType:type}})
t('fold status',()=>{
  const e=C.buildEntries([mk('a','2026-12-14','09:00'),mk('b','2026-12-14',null),mk('c','2026-12-15','08:00'),
    {id:'d',event:'calendar_complete',metadata:{entryId:'a'}},{id:'e',event:'calendar_cancel',metadata:{entryId:'c'}},
    {id:'f',event:'calendar_entry',metadata:{date:'bad',text:'y'}},{id:'g',event:'calendar_entry',metadata:{date:'2026-12-14',text:'  '}}])
  assert.deepEqual(e.map(x=>[x.id,x.status]),[['b','open'],['a','done'],['c','void']])
})
t('legacy entries (no time) parse',()=>{const [e]=C.buildEntries([{id:'z',event:'calendar_entry',text:'t',metadata:{date:'2026-01-02',text:'hi',entryType:'weird'}}]);assert.equal(e.time,null);assert.equal(e.type,'note')})
const E=(time:string|null)=>C.buildEntries([mk('a','2026-12-14',time)])
const at=(s:string)=>dayjs(s).valueOf()
t('T-15 window',()=>{assert.equal(C.computeDueAlerts(E('14:30'),at('2026-12-14T14:20'),new Set())[0].stage,'T-15');assert.equal(C.computeDueAlerts(E('14:30'),at('2026-12-14T14:10'),new Set()).length,0)})
t('T-0 window + grace',()=>{assert.equal(C.computeDueAlerts(E('14:30'),at('2026-12-14T14:30'),new Set())[0].stage,'T-0');assert.equal(C.computeDueAlerts(E('14:30'),at('2026-12-14T15:31'),new Set()).length,0)})
t('dedupe',()=>{assert.equal(C.computeDueAlerts(E('14:30'),at('2026-12-14T14:31'),new Set(['a:T-0'])).length,0)})
t('all-day',()=>{assert.equal(C.computeDueAlerts(E(null),at('2026-12-14T07:59'),new Set()).length,0);assert.equal(C.computeDueAlerts(E(null),at('2026-12-14T12:00'),new Set())[0].stage,'DAY');assert.equal(C.computeDueAlerts(E(null),at('2026-12-15T00:01'),new Set()).length,0)})
t('done entries silent',()=>{const e=C.buildEntries([mk('a','2026-12-14','14:30'),{id:'d',event:'calendar_complete',metadata:{entryId:'a'}}]);assert.equal(C.computeDueAlerts(e,at('2026-12-14T14:30'),new Set()).length,0)})
t('fired keys from log',()=>{assert.ok(C.firedAlertKeys([{id:'1',event:'calendar_alert',metadata:{alertKey:'a:T-0'}}]).has('a:T-0'))})
t('overdue',()=>{assert.ok(C.isOverdue(E('14:30')[0],at('2026-12-14T14:31')));assert.ok(!C.isOverdue(E(null)[0],at('2026-12-14T23:00')))})
t('countdown',()=>{assert.equal(C.formatCountdown(7*60e3),'T-07M');assert.equal(C.formatCountdown((2*60+15)*60e3),'T-02H 15M');assert.equal(C.formatCountdown((3*1440+4*60)*60e3),'T-3D 04H');assert.equal(C.formatCountdown(-12*60e3),'T+12M')})
t('DTG',()=>assert.equal(C.formatDTG(at('2026-12-13T14:30')),'131430J DEC 26'))
t('month grid no overflow',()=>{for(let m=0;m<12;m++){const w=C.getMonthWeeks(2027,m);assert.ok(w.length>=5&&w.length<=6);assert.equal(w[0][0].day(),1);const flat=w.flat();assert.ok(flat.some(d=>d.month()===m&&d.date()===1));assert.ok(flat.some(d=>d.month()===m&&d.date()===dayjs(new Date(2027,m,1)).daysInMonth()))}})
t('sort all-day first',()=>{const e=C.buildEntries([mk('b','2026-12-14','08:00'),mk('a','2026-12-14',null)]);assert.deepEqual(e.map(x=>x.id),['a','b'])})
console.log(`${n} tests passed`)
