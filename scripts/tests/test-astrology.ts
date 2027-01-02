// Astrology widget v2 (2026-12-15) — pure-function checks for the shared
// ambient reading used by both the dashboard and getLogContext().
// Run: npm run test:astrology
import { restoreSky, getAmbientReading, getRokuyo, getRokuyoForCalendarDate, getAstroLogAffinity, getWallClock, getSunSign, getWesternZodiac, isPersonalEntry, stampDayKey, getHourAffinity, formatLogSky } from '../../src/shared/utils/astrology'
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
// ── v15 (2027-01-01): the daily signal in words, for the Signal Bus ──
import { describeAmbientSignal } from '../../src/shared/utils/astrology'
assert(describeAmbientSignal({ rokuyo: 'Taian', moonPhase: 'Full Moon', moonIllumination: 99, personalMatch: true }) === 'Taian, Full Moon 99%, your day', 'signal in words')
assert(describeAmbientSignal({ rokuyo: 'Sensho', moonPhase: 'New Moon', moonIllumination: 0 }) === 'Sensho, New Moon 0%', 'signal in words: 0% is shown, no personal match')
assert(describeAmbientSignal({ rokuyo: 'Sensho', moonPhase: 'New Moon' }) === 'Sensho, New Moon', 'signal without a percentage')
assert(describeAmbientSignal(undefined) === null && describeAmbientSignal({ rokuyo: 'Taian' }) === null, 'no reading, no words')
// ── v13 (2026-12-30): "last" phase is the previous moon, not yesterday ──
import { getMoonPhase as mp13 } from '../../src/shared/utils/astrology'
{
  const n = (id: string, day: string, phase = 'Waning Gibbous', extra = {}) =>
    ({ id, event: 'note', text: 'n', createdAt: `${day}T12:00:00Z`, context: { astroMoonPhase: phase, astroDayKey: day }, ...extra })
  const now = { moonPhase: 'Waning Gibbous', dayKey: '2026-12-29' }
  const thisRun = [n('a', '2026-12-28'), n('b', '2026-12-26')]
  const e0 = getLunarEcho(thisRun, now)
  assert(e0.lastPhaseDayKey === null && e0.phaseCount === 0, 'entries in the current run are not an echo')
  const all = [...thisRun, n('c', '2026-11-28'), n('d', '2026-11-28', 'Waning Gibbous', { createdAt: '2026-11-28T20:00:00Z' }), n('e', '2026-10-29'), n('f', '2026-11-28', 'Full Moon')]
  const e1 = getLunarEcho(all, now)
  assert(e1.lastPhaseDayKey === '2026-11-28' && e1.phaseCount === 3, 'echo skips to the previous moon')
  assert(e1.lastPhaseLogId === 'd' && getLunarEcho([...all].reverse(), now).lastPhaseLogId === 'd', 'opens the newest entry of that day and phase, in any order')
  assert(e0.lastPhaseLogId === null, 'nothing to open when there is no earlier moon')
  const old = { id: 'o', event: 'note', text: 'n', createdAt: '2025-01-01T00:00:00Z', context: { date: '2026-06-02 12:00:00', timeZone: 'UTC' } }
  assert(buildAstroRhythm([old], { rokuyo: 'Taian', moonPhase: mp13(new Date('2026-06-02T12:00:00Z')).phase, dayKey: '2026-12-29' }, true).echo.lastPhaseLogId === 'o', 'unstamped entries open too')
  assert(getLunarEcho([{ ...n('s', '2026-11-28'), event: 'system_snapshot' }], now).lastPhaseLogId === null, 'system rows are never opened')
  // Real sky, every day for 6 years: same phase name <14 days apart is one run, else another moon
  const runs: Record<string, { start: number; last: number }> = {}
  let ok = true
  for (let d = 0; d < 2190; d++) {
    const ph = mp13(new Date(Date.UTC(2024, 0, 1 + d, 12))).phase
    const r = runs[ph]
    if (r && d - r.last > 1) { if (d - r.last < 14) ok = false; runs[ph] = { start: d, last: d } }
    else if (r) { r.last = d; if (d - r.start >= 14) ok = false }
    else runs[ph] = { start: d, last: d }
  }
  assert(ok, '14-day rule separates every run of a phase, 2024 to 2029')
}
console.log('ALL ASTROLOGY TESTS PASSED')
// ── v7 (2026-12-23): one rhythm object, built the same way on client and server ──
import { buildAstroRhythm, rhythmMatches } from '../../src/shared/utils/astrology'
const rh = buildAstroRhythm(echoLogs as any, {moonPhase:'Full Moon',dayKey:'2026-12-04',rokuyo:'Taian'}, false)
assert(rh.echo.phaseCount===echo.phaseCount && rh.echo.todayCount===1 && !rh.complete,'rhythm wraps the readers')
assert(rhythmMatches(rh,{dayKey:'2026-12-04',moonPhase:'Full Moon'}),'rhythm matches its own reading')
assert(!rhythmMatches(rh,{dayKey:'2026-12-05',moonPhase:'Full Moon'}) && !rhythmMatches(rh,{dayKey:'2026-12-04',moonPhase:'New Moon'}) && !rhythmMatches(undefined,{dayKey:'2026-12-04',moonPhase:'Full Moon'}),'stale or missing rhythm is rejected')
// ── v4 (2026-12-17): lunar countdown + Lunar Mood ──
import { getLunarCountdown, formatLunarCountdown, getLunarMoodProfile, getMoonPhase } from '../../src/shared/utils/astrology'
// v5: true moons. Shortly after the 2000-01-06 18:14 UTC new moon; true full moon 2000-01-21 04:40 UTC.
const epoch = new Date('2000-01-06T19:14:00Z')
const c0 = getLunarCountdown(epoch)
assert(c0.moonAgeDays<=0.1 && c0.waxing && c0.nextEvent==='Full Moon' && c0.daysToEvent===14,'countdown at epoch new moon')
const nearFull = getLunarCountdown(new Date('2000-01-19T12:00:00Z'), 'UTC')
// v6: full on Jan 21, so from Jan 19 it is two dates away (v5 said "tomorrow", counting 24h blocks)
assert(nearFull.nextEvent==='Full Moon' && nearFull.daysToEvent===1 && formatLunarCountdown(nearFull)==='full in 2d','countdown near full')
const pastFull = getLunarCountdown(new Date(epoch.getTime() + 20*86400000), 'UTC')
assert(!pastFull.waxing && pastFull.nextEvent==='New Moon' && pastFull.daysToEvent===9 && formatLunarCountdown(pastFull)==='new in 10d','countdown waning')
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

// ── v6 ──
{
  // calendar-day countdown: full moon 2026-12-24 01:28 UTC
  const lab = (t: string, z: string) => formatLunarCountdown(getLunarCountdown(new Date(t), z))
  assert(lab('2026-12-23T03:00:00Z', 'America/Los_Angeles') === 'full tomorrow', 'LA evening before is tomorrow, not today')
  assert(lab('2026-12-23T18:00:00Z', 'America/Los_Angeles') === 'full today', 'LA day of is today')
  assert(lab('2026-12-23T02:00:00Z', 'Asia/Tokyo') === 'full tomorrow', 'Tokyo day before is tomorrow')
  // Sun sign: solstice 2026-12-21 20:50 UTC, equinox 2026-03-20 14:46 UTC
  assert(getSunSign(new Date('2026-12-21T20:00:00Z')) === 'Sagittarius' && getSunSign(new Date('2026-12-21T21:40:00Z')) === 'Capricorn', 'sign turns at the solstice')
  assert(getSunSign(new Date('2026-03-20T14:00:00Z')) === 'Pisces' && getSunSign(new Date('2026-03-20T15:30:00Z')) === 'Aries', 'sign turns at the equinox')
  let same = 0
  for (let i = 0; i < 365; i++) { const d = new Date(Date.UTC(2026, 0, 1 + i, 12)); if (getSunSign(d) === getWesternZodiac(d)) same++ }
  assert(same >= 350, `sun sign agrees with the date table away from cusps (${same}/365)`)
  // personal entries only
  const draft = { event: 'note', text: '', createdAt: '2026-12-21T10:00:00Z', context: {} }
  assert(!isPersonalEntry(draft) && !isPersonalEntry({ event: 'system_snapshot', text: 'x' }) && isPersonalEntry({ event: 'note', text: 'hi' }), 'personal entry filter')
  assert(getLunationJourney([draft], '2026-12-21').lunationsLogged === 0, 'empty draft is not a logged moon')
  const snaps = Array.from({ length: 20 }, () => ({ event: 'system_snapshot', context: { astroRokuyo: 'Taian', astroHourlyZodiac: 'Rat', astroRokuyoModel: 'lunisolar' } }))
  const notes = Array.from({ length: 6 }, () => ({ event: 'note', text: 'n', context: { astroRokuyo: 'Senpu', astroHourlyZodiac: 'Snake', astroRokuyoModel: 'lunisolar' } }))
  assert(getAstroLogAffinity([...snaps, ...notes]).topRokuyo === 'Senpu', 'snapshots do not outvote the user')
  const h = getHourAffinity([...snaps, ...notes])
  assert(h.topHour === 'Snake' && h.topHourRange === '9–11' && h.topHourShare === 100 && h.sampled === 6, 'personal hour')
  assert(getHourAffinity(notes.slice(1)).topHour === null, 'personal hour needs 6 entries')
  // v1 stamps: dated and re-derived from context.date
  const v1 = { astroRokuyo: 'Sensho', astroMoonPhase: 'Waxing Gibbous', astroHourlyZodiac: 'Snake', date: '2026-12-21 10:00:00' }
  assert(stampDayKey(v1) === '2026-12-21' && stampDayKey({ date: null }) === null && stampDayKey({ date: 'junk' }) === null, 'v1 stamp dated')
  assert(formatLogSky(v1) === 'Taian · Snake hr · Waxing Gibbous' && formatLogSky({}) === '', 'log sky label')
  assert(getLunarEcho([{ event: 'note', text: 'n', context: v1 }], { moonPhase: 'Waxing Gibbous', dayKey: '2027-01-20' }).lastPhaseDayKey === '2026-12-21', 'v1 stamp dated in lunar echo')
  console.log('ALL ASTROLOGY v6 TESTS PASSED')
}

// ── v8: restored sky ──
{
  const pad = (n: number) => String(n).padStart(2, '0')
  const saved = (at: Date, z: string) => {
    const w = getWallClock(at, z)
    return { timeZone: z, date: `${w.year}-${pad(w.month)}-${pad(w.day)} ${pad(w.hour)}:${pad(w.minute)}:00` }
  }
  // Restored must equal what the stamp would have been, at 37h steps over 2 years
  for (const z of ['America/Los_Angeles', 'Asia/Tokyo', 'Asia/Kolkata', 'Pacific/Auckland', 'UTC']) {
    let bad = 0
    for (let i = 0; i < 480; i++) {
      const at = new Date(Date.UTC(2025, 0, 1, 0, 30) + i * 37 * 3600000)
      const r = getAmbientReading(at, z), c: any = restoreSky(saved(at, z))
      if (c.astroRokuyo !== r.rokuyo || c.astroHourlyZodiac !== r.hourlyZodiac || c.astroMoonPhase !== r.moonPhase ||
        c.astroDayKey !== r.dayKey || c.astroWesternZodiac !== r.westernZodiac || c.astroRokuyoWindow !== r.rokuyoWindow) bad++
    }
    assert(bad === 0, `restored sky equals the live stamp in ${z} (${bad} of 480 differ)`)
  }
  const stamped = { astroRokuyo: 'Taian', date: '2026-01-05 09:30:00', timeZone: 'UTC' }
  assert(restoreSky(stamped) === stamped, 'a stamped entry is left alone')
  const same = (c: any) => restoreSky(c) === c
  assert(same(null) && same(undefined) && same({}) && same({ date: '2026-01-05 09:30:00' }) && same({ date: null, timeZone: 'UTC' }), 'no saved time or zone, no sky')
  assert(same({ date: '2026-01-05 09:30:00', timeZone: 'Not/AZone' }), 'unknown zone is not read as device time')
  assert(same({ date: '2026-02-30 09:30:00', timeZone: 'UTC' }) && same({ date: '2026-03-08 02:30:00', timeZone: 'America/Los_Angeles' }) && same({ date: 'junk', timeZone: 'UTC' }), 'impossible times are refused')
  // rhythm: six old unstamped notes are enough for a day, an hour and a moon
  const old = (text: string, event = 'note') => ({ event, text, context: { date: '2026-01-05 09:30:00', timeZone: 'UTC' } })
  const now = getAmbientReading(new Date('2026-12-24T01:00:00Z'), 'UTC')
  const rh = buildAstroRhythm([...Array.from({ length: 6 }, () => old('n')), old(''), old('x', 'system_snapshot')], now, true)
  assert(rh.hour.topHour === 'Snake' && rh.hour.sampled === 6 && rh.affinity.sampled === 6 && rh.affinity.topRokuyo !== null, 'old entries count, drafts and system rows do not')
  assert(formatLogSky(old('n').context).includes('Snake hr'), 'old entries get a hover label')
  const many = Array.from({ length: 20000 }, (_, i) => ({ event: 'note', text: 'n', context: saved(new Date(Date.UTC(2020, 0, 1) + i * 2 * 3600000), 'America/Los_Angeles') }))
  const t0 = performance.now(); buildAstroRhythm(many, now, true); const ms = Math.round(performance.now() - t0)
  assert(ms < 3000, `20,000 unstamped entries in ${ms} ms`)
  console.log('ALL ASTROLOGY v8 TESTS PASSED')
}

// ── v10: one clock ──
import { getAmbientSky, isSameSky } from '../../src/shared/utils/astrology'
{
  const at = (iso: string, tz = 'America/Los_Angeles') => getAmbientSky(new Date(iso), tz)
  assert(isSameSky(at('2026-12-27T01:01:00Z'), at('2026-12-27T01:02:00Z')), 'an idle minute is the same sky')
  assert(!isSameSky(at('2026-12-27T02:59:00Z'), at('2026-12-27T03:00:00Z')), 'a new zodiac hour is a new sky')
  assert(!isSameSky(at('2026-12-27T07:59:00Z'), at('2026-12-27T08:00:00Z')), 'local midnight is a new sky')
  assert(!isSameSky(at('2026-12-27T01:01:00Z'), at('2026-12-27T01:01:00Z', 'Asia/Tokyo')), 'another zone is another sky')
}

// ── v11: the device zone fills in for a missing profile zone ──
import { getEffectiveTimeZone, parseTimeZone, rememberDeviceTimeZone } from '../../src/server/utils/time-zone'
{
  assert(parseTimeZone('Asia/Tokyo') === 'Asia/Tokyo' && parseTimeZone('UTC') === 'UTC', 'real zones are accepted')
  assert([undefined, '', 'Mars/Base', '+09:00', ['Asia/Tokyo'], "UTC'; --", 'A'.repeat(99)].every(v => parseTimeZone(v) === null), 'anything else is refused')
  const bare = { timeZone: null }, saved = { timeZone: 'America/New_York' }
  assert(getEffectiveTimeZone(bare) === null, 'no zone known')
  rememberDeviceTimeZone(bare, 'Asia/Tokyo'); rememberDeviceTimeZone(saved, 'Asia/Tokyo')
  assert(getEffectiveTimeZone(bare) === 'Asia/Tokyo' && bare.timeZone === null, 'device zone is used, profile untouched')
  assert(getEffectiveTimeZone(saved) === 'America/New_York', 'a saved zone wins')
}

// ── v16: the daily signal follows a change of time zone ──
import { needsAmbientSignal } from '../../src/shared/utils/astrology'
{
  const day = { dayKey: '2027-01-02', timeZone: 'Asia/Tokyo' }
  assert(needsAmbientSignal(day, null, null) && needsAmbientSignal(day, '2027-01-01', day), 'a new day is recorded')
  assert(!needsAmbientSignal(day, day.dayKey, day), 'same day and zone: recorded once')
  assert(needsAmbientSignal(day, day.dayKey, { ...day, timeZone: 'Europe/Paris' }), 'another zone is recorded again')
  assert(!needsAmbientSignal(day, day.dayKey, null) && !needsAmbientSignal(day, day.dayKey, { dayKey: day.dayKey }), 'nothing to compare with: left alone')
}

// ── v6: the QIE really runs, and the astrology bus reaches it ──
// From QIE v112 to astrology v5, analyzeIntentions() threw a ReferenceError
// whenever the bus held a signal (and crashed the dashboard on reload),
// so no P-ASTRO pattern could fire. Source-level checks missed it.
;(async () => {
  const store: Record<string, string> = {}
  ;(globalThis as any).localStorage = {
    getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v }, removeItem: (k: string) => { delete store[k] },
  }
  const qie: any = await import('../../src/client/stores/intentionEngine')
  const r = getAmbientReading(new Date(), 'UTC')
  qie.recordAstrologySignal(r.rokuyo, r.moonPhase, r.moonIllumination, r.hourlyZodiac, r.westernZodiac,
    { dayKey: r.dayKey, timeZone: 'UTC', personalHour: r.hourlyZodiac, personalHourShare: 40, lunarMoodDelta: -20 })
  const names = (): string[] => qie.analyzeIntentions().map((p: any) => p.pattern)
  const first = names()
  assert(first.includes('astro-personal-hour') && first.includes('astro-lunar-mood-dip'), 'QIE runs and P-ASTRO patterns fire')
  qie.recordJournalSignal(50)
  qie.intentionEngine.set({ ...qie.intentionEngine.get(), lastAnalysis: 0 })
  assert(!names().includes('astro-personal-hour'), 'personal-hour nudge stops once something is written')
  // newest reading wins whatever the array order
  const st = qie.intentionEngine.get()
  const old = { timestamp: Date.now() - 86400000, source: 'astrology', signal: 'ambient_reading', metadata: { dayKey: 'old' } }
  qie.intentionEngine.set({ ...st, signals: [...st.signals, old] })
  assert(qie.getLatestAstrologyReading().dayKey === r.dayKey, 'latest reading is by timestamp')
  console.log('ALL ASTROLOGY QIE TESTS PASSED')
  process.exit(0)
})().catch(e => { console.error('FAIL', e); process.exit(1) })
