// Runtime harness for Badge Engine v51 (THE GREENHOUSE). Run: npx tsx scripts/test_badge_v61.ts
const store: Record<string, string> = {}
;(globalThis as any).window = globalThis
;(globalThis as any).localStorage = {
  getItem: (k: string) => (k in store ? store[k] : null),
  setItem: (k: string, v: string) => { store[k] = String(v) },
  removeItem: (k: string) => { delete store[k] },
}
;(globalThis as any).fetch = () => Promise.resolve({})
const reset = () => { for (const k of Object.keys(store)) delete store[k] }
let pass = 0, fail = 0
const ok = (n: string, c: boolean) => { c ? pass++ : (fail++, console.log('FAIL', n)); if (c) console.log('PASS', n) }
;(async () => {
  const E: any = await import('../src/client/utils/easter-eggs')
  const B: any = await import('../src/client/utils/badges')
  ok('no false positive', E.checkGreenhouseEngine('Went for a walk and had soup.').length === 0)
  ok('single hit', E.checkGreenhouseEngine('I spent the day in the greenhouse').includes('greenhouse_enter'))
  ok('multi hit', E.checkGreenhouseEngine('I sowed, then pruned, then composted').length === 3)
  ok('sprout', E.checkGreenhouseEngine('the first seedling appeared').includes('sprout_up'))
  ok('watering', E.checkGreenhouseEngine('I watered the plants').includes('watering_can'))
  ok('no bare water', !E.checkGreenhouseEngine('I drank water').includes('watering_can'))
  ok('repot', E.checkGreenhouseEngine('time to repot, it is root bound').includes('repot_it'))
  ok('bloom no substring', !E.checkGreenhouseEngine('rebloomed budget').includes('slow_bloom'))
  ok('dormant', E.checkGreenhouseEngine('winter rest, fallow season').includes('dormancy'))
  ok('secrets', E.checkGreenhouseSecrets('Feed me! I am Groot. greatest botanist').length === 3)
  ok('secret no false pos', E.checkGreenhouseSecrets('a calm morning').length === 0)
  reset()
  ok('session needs 3', E.checkGreenhouseSession('sow prune') === null)
  ok('session at 3', E.checkGreenhouseSession('sow prune compost') === 'greenhouse_session')
  ok('session once', E.checkGreenhouseSession('sow prune compost') === null)
  reset()
  ok('Mar 7', E.checkGreenhouseCalendar(new Date(2027, 2, 7)).includes('burbank_day'))
  ok('May 1', E.checkGreenhouseCalendar(new Date(2027, 4, 1)).includes('may_day_grow'))
  ok('Jun 5', E.checkGreenhouseCalendar(new Date(2027, 5, 5)).includes('world_env_day'))
  ok('off day', E.checkGreenhouseCalendar(new Date(2027, 5, 3)).length === 0)
  reset()
  ok('golden 17:30', E.checkGoldenHourGrow(new Date(2027, 2, 3, 17, 30)) === 'golden_hour_grow')
  reset()
  ok('no golden 18:00', E.checkGoldenHourGrow(new Date(2027, 2, 3, 18, 0)) === null)
  ok('no golden 15:59', E.checkGoldenHourGrow(new Date(2027, 2, 3, 15, 59)) === null)
  reset()
  ok('no early tiers', E.checkGreenhouseProgress({ streak: 13, checkInDays: 29 }).length === 0)
  const p = E.checkGreenhouseProgress({ streak: 14, checkInDays: 30 })
  ok('fortnight + sapling', p.includes('grow_fortnight') && p.includes('sapling_tier'))
  ok('no young early', !p.includes('young_tree'))
  const p2 = E.checkGreenhouseProgress({ streak: 90, checkInDays: 365 })
  ok('evergreen/young/oak', ['evergreen_90', 'young_tree', 'old_oak'].every((x: string) => p2.includes(x)))
  reset()
  for (const id of ['greenhouse_enter','seed_tray','sprout_up','watering_can','green_thumb','photosynth','compost_turn','prune_back','repot_it','slow_bloom','dormancy','first_harvest'])
    B.awardBadge(id)
  const p3 = E.checkGreenhouseProgress()
  ok('entry/class/complete', ['greenhouse_entry', 'greenhouse_class', 'greenhouse_complete'].every((x: string) => p3.includes(x)))
  for (const id of ['burbank_day','may_day_grow','world_env_day']) B.awardBadge(id)
  ok('seasons_arc', E.checkGreenhouseProgress().includes('seasons_arc'))
  B.awardBadge('greenhouse_session'); B.awardBadge('grow_fortnight'); B.awardBadge('sapling_tier')
  ok('tended_arc', E.checkGreenhouseProgress().includes('tended_arc'))
  B.awardBadge('old_oak')
  ok('greenhouse_opus', E.checkGreenhouseProgress().includes('greenhouse_opus'))
  reset()
  ok('run hook returns array', Array.isArray(E.runGreenhouseCheckIn()))
  ok('dojo still works', E.checkDojoEngine('kata and kiai').length === 2)
  const ids = ['greenhouse_enter','burbank_day','greenhouse_session','greenhouse_opus','audrey_two','old_oak']
  ok('records exist', ids.every(i => B.BADGES[i] && B.BADGES[i].symbol && B.BADGES[i].unlockMessage))
  ok('secrets hidden', ['audrey_two','i_am_groot','mars_botanist'].every(i => B.BADGES[i].hidden))
  console.log(`\n${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})()
