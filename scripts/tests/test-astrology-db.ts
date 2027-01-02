// Astrology widget v7 (2026-12-23): getAstroRhythm() against a real Postgres.
// Creates tables and rows, so it only runs on a database named *_test.
// Run: DB_HOST=… DB_PORT=… DB_NAME=lot_test DB_USER=… DB_PASSWORD=… DB_SSL=false npm run test:astrology:db
import { randomUUID } from 'crypto'
import { Op } from 'sequelize'
import { sequelize } from '../../src/server/utils/db'
import { User } from '../../src/server/models/user'
import { Log } from '../../src/server/models/log'
import { WeatherResponse } from '../../src/server/models/weather-response'
import { getAstroRhythm } from '../../src/server/utils/astrology-rhythm'
import { updateProfileTimeZone } from '../../src/server/utils/profile-time-zone'
import { getLogContext } from '../../src/server/utils/logs'
import { executeDailyOSSnapshotJob } from '../../src/server/scheduled-jobs'
import { getAmbientReading } from '../../src/shared/utils/astrology'

const assert = (c: any, m: string) => { if (!c) { console.error('FAIL', m); process.exit(1) } else console.log('ok', m) }
const DAY = 86400000

;(async () => {
  if (!/_test$/.test(sequelize.config.database || '')) throw new Error('refusing: database name must end in _test')
  await User.sync(); await Log.sync(); await WeatherResponse.sync()
  const now = new Date('2026-12-23T18:00:00Z')
  const user = { id: randomUUID(), timeZone: 'America/Los_Angeles', hideActivityLogs: false }
  const other = { ...user, id: randomUUID() }
  for (const u of [user, other]) await User.create({ id: u.id, email: `${u.id}@example.test` } as any)

  const row = (at: Date, event: string, text: string, metadata = {}, userId = user.id) => {
    const r = getAmbientReading(at, user.timeZone)
    return { userId, event, text, metadata, createdAt: at, updatedAt: at, context: {
      astroRokuyo: r.rokuyo, astroRokuyoModel: 'lunisolar', astroRokuyoWindow: r.rokuyoWindow, astroMoonPhase: r.moonPhase,
      astroHourlyZodiac: r.hourlyZodiac, astroDayKey: r.dayKey } }
  }
  const rows: any[] = []
  // 20 notes, one every 20 days, all at the same time of day: older than every system row below
  for (let i = 1; i <= 20; i++) rows.push(row(new Date(now.getTime() - (30 + i * 20) * DAY), 'note', `\n note ${i}`))
  // 700 newer system rows, enough to push every note out of a 500-row window
  for (let i = 0; i < 700; i++) rows.push(row(new Date(now.getTime() - i * 30 * 60000), 'system_snapshot', 'sys'))
  // three calm check-ins today, blank drafts, and another user's note
  for (let i = 1; i <= 3; i++) rows.push(row(new Date(now.getTime() - i * 60000), 'emotional_checkin', 'x', { emotionalState: 'calm' }))
  rows.push(row(now, 'note', ''), row(now, 'note', ' \n\t\r '), row(now, 'note', 'not mine', {}, other.id))
  await Log.bulkCreate(rows)

  const r = await getAstroRhythm(user, now)
  assert(r.complete, 'complete when everything was read')
  assert(r.affinity.sampled === 23, `20 notes + 3 check-ins, no system, blank or foreign rows (${r.affinity.sampled})`)
  assert(r.echo.todayCount === 3, 'today counts the three check-ins')
  assert(r.mood.phaseTopState === 'calm' && r.mood.phaseCheckins === 3, 'emotionalState is read from metadata')
  assert(r.hour.topHour === 'Snake' || r.hour.topHour === 'Horse', `hour comes from old notes (${r.hour.topHour})`)
  assert(r.journey.lunationsLogged >= 13, `moons reach back past the 500-row window (${r.journey.lunationsLogged})`)
  assert(r.dayKey === '2026-12-23', 'reading uses the profile timeZone')
  // v14: the entry to open comes from the full history, not the loaded 500 rows
  const { echo } = await getAstroRhythm(user, new Date('2027-01-04T18:00:00Z'))
  const target = echo.lastPhaseLogId ? await Log.findByPk(echo.lastPhaseLogId) : null
  const newer = target ? await Log.count({ where: { userId: user.id, createdAt: { [Op.gt]: target.createdAt } } }) : 0
  assert(target?.userId === user.id && target.event === 'note' && target.context.astroDayKey === echo.lastPhaseDayKey && newer > 500,
    `echo names the entry itself, ${newer} rows back`)

  const cut = await getAstroRhythm(user, now, 10)
  assert(!cut.complete && cut.affinity.sampled === 8, 'capped read is marked incomplete (10 newest rows, 2 blank)')
  const hidden = await getAstroRhythm({ ...user, hideActivityLogs: true }, now)
  assert(hidden.affinity.sampled === 20 && hidden.echo.todayCount === 0, 'hideActivityLogs counts notes only')
  // v8: notes from before the stamp, carrying only their saved local time and zone
  const past = { ...user, id: randomUUID() }
  await User.create({ id: past.id, email: `${past.id}@example.test` } as any)
  await Log.bulkCreate(Array.from({ length: 6 }, (_, i) => ({ userId: past.id, event: 'note', text: 'old', metadata: {},
    createdAt: new Date(Date.UTC(2026, 2, 1 + i, 3)), updatedAt: now,
    context: { date: `2026-03-0${i + 1} 09:30:00`, timeZone: 'America/Los_Angeles' } })) as any)
  const restored = await getAstroRhythm(past, now)
  assert(restored.hour.topHour === 'Snake' && restored.affinity.sampled === 6, 'unstamped notes count, by saved time and not createdAt')
  assert((await Log.findOne({ where: { userId: past.id } }))!.context.astroRokuyo === undefined, 'restoring writes nothing back')
  const empty = await getAstroRhythm({ ...user, id: randomUUID() }, now)
  assert(empty.complete && empty.affinity.topRokuyo === null && empty.journey.lunationsLogged === 0, 'no entries')

  // v12: the midnight snapshot has no browser; it uses the zone on the latest own entry
  const [noZone, saved, silent] = [randomUUID(), randomUUID(), randomUUID()]
  for (const id of [noZone, saved, silent])
    await User.create({ id, email: `${id}@example.test`, lastSeenAt: new Date(), timeZone: id === saved ? 'America/New_York' : null } as any)
  const at = (min: number) => new Date(Date.now() - min * 60000)
  const entry = (userId: string, min: number, timeZone: string | null, event = 'note') =>
    ({ userId, event, text: 'x', metadata: {}, context: { timeZone }, createdAt: at(min), updatedAt: at(min) })
  await Log.bulkCreate([
    entry(noZone, 60, 'Europe/Paris'), entry(noZone, 30, 'Asia/Tokyo'), entry(noZone, 20, null),
    entry(noZone, 10, 'Europe/Paris', 'system_snapshot'), entry(saved, 30, 'Asia/Tokyo'),
  ] as any)
  const before = new Date()
  const job = await executeDailyOSSnapshotJob()
  const after = new Date()
  assert(job.success, 'snapshot job runs')
  const snap = async (userId: string) =>
    (await Log.findOne({ where: { userId, event: 'system_snapshot' }, order: [['createdAt', 'DESC']] }))!.context
  const tokyo = await snap(noZone)
  assert(tokyo.timeZone === 'Asia/Tokyo', `latest own entry with a zone wins (${tokyo.timeZone})`)
  assert([before, after].some((d) => getAmbientReading(d, 'Asia/Tokyo').hourlyZodiac === tokyo.astroHourlyZodiac), `snapshot hour is the user's (${tokyo.astroHourlyZodiac})`)
  assert((await snap(saved)).timeZone === 'America/New_York', 'a saved profile zone wins over entries')
  assert((await snap(silent)).timeZone === null, 'no zone anywhere: none is claimed')
  assert((await User.findByPk(noZone))!.timeZone === null, 'the zone is not written to the profile')

  // v16: the zone follows the city
  const mover = randomUUID()
  await User.create({ id: mover, email: `${mover}@example.test`, city: 'Tokyo', country: 'JPN', timeZone: 'America/New_York' } as any)
  const zoneOf = async () => (await User.findByPk(mover))!.timeZone
  const me = (await User.findByPk(mover))!
  assert(await updateProfileTimeZone(me, true, async () => 'Asia/Tokyo') && await zoneOf() === 'Asia/Tokyo', 'a move saves the new zone')
  assert((await getLogContext(me)).timeZone === 'Asia/Tokyo' && !me.changed('timeZone'), 'the entry about the move is stamped in the new zone')
  assert(!await updateProfileTimeZone(me, false, async () => 'Asia/Tokyo'), 'same zone: nothing to announce')
  assert(!await updateProfileTimeZone(me, false, async () => { throw new Error('offline') }) && await zoneOf() === 'Asia/Tokyo', 'not moved: a failed lookup keeps the zone')
  const slow = (await User.findByPk(mover))!
  await User.update({ city: 'Paris', country: 'FRA', timeZone: 'Europe/Paris' }, { where: { id: mover } })
  await updateProfileTimeZone(slow, true, async () => 'Asia/Seoul')
  assert(await zoneOf() === 'Europe/Paris', 'a late answer does not overwrite a newer city')
  const stuck = (await User.findByPk(mover))!
  assert(await updateProfileTimeZone(stuck, true, () => new Promise(() => {}), 50) && await zoneOf() === null, 'moved and no answer: the old zone is cleared')

  const testIds = [user.id, other.id, past.id, noZone, saved, silent, mover]
  await User.destroy({ where: { id: testIds } })
  assert(await Log.count({ where: { userId: testIds } }) === 0, 'test rows removed')
  console.log('ALL ASTROLOGY DB TESTS PASSED')
  process.exit(0)
})().catch(e => { console.error('FAIL', e.message); process.exit(1) })
