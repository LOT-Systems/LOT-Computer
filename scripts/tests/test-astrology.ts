// Astrology widget v2 (2026-12-15) — pure-function checks for the shared
// ambient reading used by both the dashboard and getLogContext().
// Run: npm run test:astrology
import { getAmbientReading, getRokuyo, getRokuyoForCalendarDate, getAstroLogAffinity, getWallClock } from '../../src/shared/utils/astrology'
const assert = (c: any, m: string) => { if (!c) { console.error('FAIL', m); process.exit(1) } else console.log('ok', m) }
assert(getRokuyoForCalendarDate(2000,1,1)==='Sensho','anchor')
assert(getRokuyoForCalendarDate(2000,1,7)==='Sensho','cycle 6')
assert(getRokuyoForCalendarDate(1999,12,31)==='Shakku','pre-anchor negative modulo')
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
assert(getDaysUntilRokuyo('2000-01-01','Sensho')===0,'days-until today')
assert(getDaysUntilRokuyo('2000-01-01','Shakku')===5,'days-until wraps')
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
const epoch = new Date('2000-01-06T18:14:00Z')
const c0 = getLunarCountdown(epoch)
assert(c0.moonAgeDays===0 && c0.waxing && c0.nextEvent==='Full Moon' && c0.daysToEvent===14,'countdown at epoch new moon')
const nearFull = getLunarCountdown(new Date(epoch.getTime() + 13.5*86400000))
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
