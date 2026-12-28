// Runtime harness for Badge Engine v50 (THE DOJO). Run: npx tsx scripts/test_badge_v60.ts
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
  ok('no false positive', E.checkDojoEngine('Went for a walk and had soup.').length === 0)
  ok('single hit', E.checkDojoEngine('Today I walked into the dojo').includes('dojo_enter'))
  ok('multi hit', E.checkDojoEngine('kata, then kiai, then mokuso').length === 3)
  ok('ukemi/break-fall', E.checkDojoEngine('learning to fall is ukemi').includes('mat_roll'))
  ok('ma-ai', E.checkDojoEngine('I need breathing room').includes('ma_ai'))
  ok('empty your cup', E.checkDojoEngine('empty your cup').includes('empty_cup'))
  ok('secrets', E.checkDojoSecrets('Skadoosh! no mercy. I know kung fu').length === 3)
  ok('secret no false pos', E.checkDojoSecrets('a calm morning').length === 0)
  reset()
  ok('session needs 3', E.checkDojoSession('dojo kata') === null)
  ok('session at 3', E.checkDojoSession('dojo kata sensei') === 'dojo_session')
  ok('session once', E.checkDojoSession('dojo kata sensei') === null)
  reset()
  ok('Jan 11', E.checkDojoCalendar(new Date(2027, 0, 11)).includes('kagami_biraki'))
  ok('Oct 28', E.checkDojoCalendar(new Date(2027, 9, 28)).includes('kano_day'))
  ok('Dec 14', E.checkDojoCalendar(new Date(2027, 11, 14)).includes('ueshiba_day'))
  ok('off day', E.checkDojoCalendar(new Date(2027, 5, 3)).length === 0)
  reset()
  ok('dawn 06:30', E.checkDawnDojo(new Date(2027, 2, 3, 6, 30)) === 'dawn_dojo')
  reset()
  ok('no dawn 07:00', E.checkDawnDojo(new Date(2027, 2, 3, 7, 0)) === null)
  ok('no dawn 04:59', E.checkDawnDojo(new Date(2027, 2, 3, 4, 59)) === null)
  reset()
  ok('no early belts', E.checkDojoProgress({ streak: 6, checkInDays: 20 }).length === 0)
  const p = E.checkDojoProgress({ streak: 7, checkInDays: 21 })
  ok('kata_week + yellow', p.includes('kata_week') && p.includes('yellow_belt'))
  ok('no brown early', !p.includes('brown_belt'))
  const p2 = E.checkDojoProgress({ streak: 60, checkInDays: 300 })
  ok('kata_master/brown/black', ['kata_master', 'brown_belt', 'black_belt'].every((x: string) => p2.includes(x)))
  reset()
  for (const id of ['dojo_enter','kata_flow','white_belt','belt_up','breath_kiai','sensei_voice','mat_roll','mokuso','empty_cup','wax_on','ma_ai','zanshin'])
    B.awardBadge(id)
  const p3 = E.checkDojoProgress()
  ok('entry/class/complete', ['dojo_entry', 'dojo_class', 'dojo_complete'].every((x: string) => p3.includes(x)))
  for (const id of ['kagami_biraki','kano_day','ueshiba_day']) B.awardBadge(id)
  ok('belt_arc', E.checkDojoProgress().includes('belt_arc'))
  B.awardBadge('dojo_session'); B.awardBadge('kata_week'); B.awardBadge('yellow_belt')
  ok('kata_arc', E.checkDojoProgress().includes('kata_arc'))
  B.awardBadge('black_belt')
  ok('dojo_opus', E.checkDojoProgress().includes('dojo_opus'))
  reset()
  const out = E.runDojoCheckIn()
  ok('run hook returns array', Array.isArray(out))
  const ids = ['dojo_enter','kagami_biraki','dojo_session','dojo_opus','no_mercy','black_belt']
  ok('records exist', ids.every(i => B.BADGES[i] && B.BADGES[i].symbol && B.BADGES[i].unlockMessage))
  ok('secrets hidden', ['no_mercy','secret_ingredient','know_kung_fu'].every(i => B.BADGES[i].hidden))
  console.log(`\n${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})()
