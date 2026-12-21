// Astrology widget v2 (2026-12-15) — pure-function checks for the shared
// ambient reading used by both the dashboard and getLogContext().
// Run: npm run test:astrology
import { getAmbientReading, getRokuyo, getRokuyoForCalendarDate, getAstroLogAffinity, getWallClock } from '../../src/shared/utils/astrology'
const assert = (c: any, m: string) => { if (!c) { console.error('FAIL', m); process.exit(1) } else console.log('ok', m) }
// v5 (2026-12-21): rokuyo is lunisolar now. Lunar 1/1 is always Sensho.
assert(getRokuyoForCalendarDate(2025,1,29)==='Sensho' && getRokuyoForCalendarDate(2026,2,17)==='Sensho','lunar new year = Sensho')
assert(getRokuyoForCalendarDate(2025,1,1)==='Sensho','2025-01-01 = lunar 12/2 = Sensho')
// 2026-12-15 01:06 UTC = 2026-12-14 17:06 in LA
const t = new Date('2026-12-15T01:06:00Z')
const la = getAmbientReading(t,'America/Los_Angeles'), tk = getAmbientReading(t,'Asia/Tokyo')
console.log(la, tk)
assert(la.dayKey==='2026-12-14' && tk.dayKey==='2026-12-15','dayKey tz-aware')
assert(la.rokuyo===getRokuyoForCalendarDate(2026,12,14),'LA rokuyo uses local date')
assert(la.hourlyZodiac==='Rooster' && tk.hourlyZodiac==='Snake','hour tz-aware')
assert(la.moonPhase===tk.moonPhase,'moon global')
assert(getWallClock(t,'Not/AZone').year>2000,'bad tz falls back')
const logs = [...Array(5)].map(()=>({context:{astroRokuyo:'Taian',astroMoonPhase:'Full Moon'}})).concat([{context:{astroRokuyo:'Sensho'}},{context:{}} as any])
const a = getAstroLogAffinity(logs,'Taian')
console.log(a)
assert(a.topRokuyo==='Taian' && a.sampled===6 && a.topRokuyoShare===83 && a.todayRokuyoCount===5,'affinity')
assert(getAstroLogAffinity(logs.slice(0,3)).topRokuyo===null,'min sample')
// ── v3 (2026-12-16): forecast + Lunar Echo ──
import { getDaysUntilRokuyo, getRokuyoForecast, getLunarEcho } from '../../src/shared/utils/astrology'
assert(getDaysUntilRokuyo('2026-12-21','Taian')===0,'days-until today')
assert(getDaysUntilRokuyo('2026-12-21','Butsumetsu')===5,'days-until wraps')
assert(getDaysUntilRokuyo('2026-12-08','Senpu')===0 && getDaysUntilRokuyo('2026-12-08','Shakku')===2,'days-until across lunar month reset')
assert(getDaysUntilRokuyo('2000-01-01','Nope')===null && getDaysUntilRokuyo('bad','Taian')===null,'days-until guards')
const fc = getRokuyoForecast('2026-12-31',3)
assert(fc.length===3 && fc[0].dayKey==='2027-01-01' && fc[0].rokuyo===getRokuyoForCalendarDate(2027,1,1),'forecast crosses year')
const echoLogs = [
  {context:{astroMoonPhase:'Full Moon',astroDayKey:'2026-11-05'}},
  {context:{astroMoonPhase:'Full Moon',astroDayKey:'2026-10-06'}},
  {context:{astroMoonPhase:'Full Moon'}},
  {context:{astroMoonPhase:'Full Moon',astroDayKey:'2026-12-04',astroRokuyoWindow:'favored'}},
  {context:{astroMoonPhase:'New Moon',astroDayKey:'2026-11-20'}},
  {context:null},
]
const echo = getLunarEcho(echoLogs as any,{moonPhase:'Full Moon',dayKey:'2026-12-04'})
console.log(echo)
assert(echo.phaseCount===3 && echo.lastPhaseDayKey==='2026-11-05','echo phase history')
assert(echo.todayCount===1 && echo.todayFavoredCount===1,'echo today')
console.log('ALL ASTROLOGY TESTS PASSED')
// ── v4 (2026-12-17): lunar countdown + Lunar Mood ──
import { getLunarCountdown, formatLunarCountdown, getLunarMoodProfile, getMoonPhase } from '../../src/shared/utils/astrology'
// v5: true moons. Shortly after the 2000-01-06 18:14 UTC new moon; true full moon 2000-01-21 04:40 UTC.
const epoch = new Date('2000-01-06T19:14:00Z')
const c0 = getLunarCountdown(epoch)
assert(c0.moonAgeDays<=0.1 && c0.waxing && c0.nextEvent==='Full Moon' && c0.daysToEvent===14,'countdown at epoch new moon')
const nearFull = getLunarCountdown(new Date('2000-01-19T12:00:00Z'))
assert(nearFull.nextEvent==='Full Moon' && nearFull.daysToEvent===1 && formatLunarCountdown(nearFull)==='full tomorrow','countdown near full')
const pastFull = getLunarCountdown(new Date(epoch.getTime() + 20*86400000))
assert(!pastFull.waxing && pastFull.nextEvent==='New Moon' && pastFull.daysToEvent===9 && formatLunarCountdown(pastFull)==='new in 9d','countdown waning')
const pre = getLunarCountdown(new Date('1999-12-31T00:00:00Z'))
assert(pre.moonAgeDays>=0 && pre.moonAgeDays<29.6,'countdown before epoch stays in range')
// countdown agrees with phase names across a month of samples
let agree = true
for (let h=0; h<30*24; h+=7) { const d=new Date(Date.UTC(2026,11,1)+h*3600000); const p=getMoonPhase(d).phase, k=getLunarCountdown(d)
  if (p==='Full Moon' && !(k.daysToEvent<=1 || (!k.waxing && k.moonAgeDays<16.3))) agree=false
  if (p.startsWith('Waxing') && !k.waxing) agree=false
  if (p.startsWith('Waning') && k.waxing) agree=false }
assert(agree,'countdown agrees with getMoonPhase')
const moodLogs = [
  ...['anxious','anxious','calm'].map(s=>({event:'emotional_checkin',metadata:{emotionalState:s},context:{astroMoonPhase:'Full Moon'}})),
  ...['calm','calm','grateful'].map(s=>({event:'emotional_checkin',metadata:{emotionalState:s},context:{astroMoonPhase:'New Moon'}})),
  {event:'note',metadata:{emotionalState:'calm'},context:{astroMoonPhase:'Full Moon'}},
  {event:'emotional_checkin',metadata:{emotionalState:'calm'},context:{}},
]
const mm = getLunarMoodProfile(moodLogs as any,'Full Moon')
console.log(mm)
assert(mm.phaseCheckins===3 && mm.sampled===6 && mm.phaseTopState==='anxious','lunar mood counts')
assert(mm.phasePositiveShare===33 && mm.overallPositiveShare===67 && mm.delta===-34,'lunar mood delta')
assert(getLunarMoodProfile(moodLogs as any,'Waxing Crescent').phaseTopState===null,'lunar mood min sample')
console.log('ALL ASTROLOGY v4 TESTS PASSED')
// ── v5 (2026-12-21): True Sky — lunisolar calendar, true moons, Lunation Journey ──
import { getLunarDate, formatLunarDate, getFlatRokuyoForCalendarDate, rokuyoOfStamp, getLunationJourney, getMoonAge } from '../../src/shared/utils/astrology'
assert(formatLunarDate(getLunarDate(2023,3,22))==='leap 2/1' && formatLunarDate(getLunarDate(2023,4,20))==='3/1','2023 leap 2nd month')
assert(formatLunarDate(getLunarDate(2026,12,9))==='11/1' && formatLunarDate(getLunarDate(2026,12,21))==='11/13','Dec 2026 lunar month 11')
assert(getRokuyoForCalendarDate(2026,12,21)==='Taian' && getRokuyoForCalendarDate(2026,12,8)==='Senpu','rokuyo resets at new moon')
assert(getFlatRokuyoForCalendarDate(2000,1,1)==='Sensho' && getFlatRokuyoForCalendarDate(1999,12,31)==='Shakku','legacy flat cycle kept')
// true full moon 2026-12-24 01:28 UTC (USNO)
const fm = getLunarCountdown(new Date('2026-12-23T12:00:00Z'))
assert(fm.nextEvent==='Full Moon' && fm.daysToEvent===0,'true full moon 2026-12-24')
assert(getMoonPhase(new Date('2026-12-24T01:28:00Z')).phase==='Full Moon' && getMoonPhase(new Date('2026-12-24T01:28:00Z')).illumination===100,'phase at true full')
const age = getMoonAge(new Date('2026-12-09T01:00:00Z'))
assert(age.age < 0.2 && age.length > 29 && age.length < 30,'moon age resets at true new moon 2026-12-09')
const r5 = getAmbientReading(new Date('2026-12-21T01:10:00Z'),'Asia/Tokyo')
assert(r5.lunarDate==='11/13' && r5.lunarMonth===11 && r5.lunarDay===13 && r5.rokuyo==='Taian','reading carries lunar date')
assert(rokuyoOfStamp({astroRokuyo:'Sensho',astroDayKey:'2026-12-21'})==='Taian','legacy stamp re-derived from dayKey')
assert(rokuyoOfStamp({astroRokuyo:'Sensho',astroDayKey:'2026-12-21',astroRokuyoModel:'lunisolar'})==='Sensho','v5 stamp trusted')
assert(rokuyoOfStamp({astroRokuyo:'Sensho'})==='Sensho','v1 stamp kept')
const jLogs = [
  {context:{astroDayKey:'2026-12-20'}}, {context:{astroDayKey:'2026-12-10'}}, // this moon (11)
  {createdAt:'2026-11-25T10:00:00Z'},                                        // last moon (10)
  {createdAt:'2026-10-25T10:00:00Z'},                                        // moon 9
  {createdAt:'2026-08-01T10:00:00Z'},                                        // gap, older
  {context:{astroDayKey:'2027-02-01'}}, {context:{}}, {createdAt:'nonsense'},
]
const lj = getLunationJourney(jLogs as any,'2026-12-21')
console.log(lj)
assert(lj.lunationsLogged===4 && lj.thisMoonEntries===2 && lj.lastMoonEntries===1 && lj.moonStreak===3,'lunation journey')
assert(getLunationJourney([] as any,'2026-12-21').moonStreak===0 && getLunationJourney(jLogs as any,'bad').lunationsLogged===0,'lunation journey guards')
console.log('ALL ASTROLOGY v5 TESTS PASSED')
