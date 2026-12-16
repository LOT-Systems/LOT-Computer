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
