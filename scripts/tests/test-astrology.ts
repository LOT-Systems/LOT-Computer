/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */


// Run: npm run test:astrology (no server or database needed)
import assert from 'node:assert'
import * as A from '../../src/shared/utils/astrology.ts'
const r=(d:string,z='Asia/Tokyo')=>A.getAmbientReading(new Date(d),z)
// Published Japanese calendar: 1 Jan 2024 赤口, 1 Jan 2026 大安
assert.equal(r('2024-01-01T03:00Z').rokuyo,'Shakku')
assert.equal(r('2024-02-10T03:00Z').rokuyo,'Sensho')
assert.equal(r('2026-01-01T03:00Z').rokuyo,'Taian')
assert.equal(r('2025-07-25T03:00Z').rokuyo,'Shakku') // leap 6/1
// zone boundaries
const i='2026-12-26T01:01:00Z'
assert.deepEqual([r(i,'America/New_York').dateKey,r(i,'America/New_York').hourlyZodiac],['2026-12-25','Dog'])
assert.deepEqual([r(i).dateKey,r(i).hourlyZodiac],['2026-12-26','Snake'])
assert.equal(r(i,'America/New_York').moonIllumination,r(i).moonIllumination)
assert.equal(r('2026-12-26T00:30Z','UTC').hourlyZodiac,'Rat')
assert.ok(r(i,'Not/AZone').dateKey)
assert.deepEqual(A.getZodiacHourRange('Rat'),{start:23,end:1}); assert.deepEqual(A.getZodiacHourRange('Pig'),{start:21,end:23})
for(let h=0;h<24;h++){const x=A.getZodiacHourRange(A.getHourlyZodiac(new Date(2026,0,1,h)))!;assert.ok((h-x.start+24)%24<2)}
// personal
const cur=r(i,'UTC')
const L=(n:number,event:string,extra={})=>Array.from({length:n},()=>({event,createdAt:'2026-12-26T01:00:00Z',text:'x',...extra}))
let p=A.getPersonalAstrology([...L(9,'note'),...L(50,'system_snapshot'),...L(5,'note',{text:' '})],cur,'UTC')
assert.deepEqual(p,{entries:9,todayEntries:9,peakHour:null,phaseMood:null})
p=A.getPersonalAstrology([...L(9,'note'),...L(3,'emotional_checkin',{metadata:{emotionalState:'calm'}})],cur,'UTC')
assert.deepEqual(p.peakHour,{animal:'Ox',count:12}); assert.deepEqual(p.phaseMood,{state:'calm',count:3,total:3})
console.log('Astrology checks passed')
