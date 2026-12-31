/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 F42 — reading how a person feels.
 *
 * The shared Energy analyzer counts any note containing "husband", "heart",
 * "close" or "date" as a romantic gain, and charges energy for every answer.
 * For QI·46 that read "My husband died" as full energy and deep connection.
 * This reader is engine-local: other surfaces keep the shared analyzer.
 *
 * Pure, deterministic, no network. English only, like the ideation scan.
 * It returns numbers and labels, never text. It does not touch risk.
 */

import type { Log } from '#shared/types'
import { analyzeEnergyState, type EnergyState } from './energy.js'

const RECENT = 20 // newest signals that say something about how the person feels

// How each check-in state feels. Separate from what it costs: excitement costs energy but is light.
const CHECKIN_FEELING: Record<string, number> = {
  energized: 1, calm: 1, peaceful: 1, grateful: 1, hopeful: 1, fulfilled: 1, content: 1, excited: 1,
  tired: -0.5, restless: -0.5, uncertain: -0.5, anxious: -1, overwhelmed: -1, exhausted: -1,
}

export const KIN =
  '(?:husband|wife|partner|boyfriend|girlfriend|fianc[eé]e?|father|dad|mother|mom|mum|son|daughter|brother|sister|' +
  'baby|child|grandfather|grandpa|grandmother|grandma|uncle|aunt|cousin|friend|best friend|dog|cat)'

const LIGHT = new RegExp(
  '\\b(happy|happier|happiest|joy|joyful|grateful|thankful|blessed|glad|proud|delighted|excited|hopeful|peaceful|calm|' +
    'content|relaxed|rested|refreshed|energi[sz]ed|wonderful|amazing|beautiful|lovely|great|good|best day|fun|laughed|' +
    'laughing|danced|celebrated|relieved|i love|loved it|in love|better|gorgeous|delicious|perfect|laughter|smiling|smiled|sang|' +
    'singing|enjoyed|enjoying|(?<=don\'t )enjoy|thrilled|peace|strong|stronger|feel(?:ing)? light|lighter|like myself again|feel alive|safe|at ease|bliss|feel(?:ing)? loved|felt loved|looking up|brand new|promotion|sweet evening|cozy|cosy)\\b', 'g')
const HEAVY = new RegExp(
  '\\b(sad|sadness|unhappy|miserable|depressed|hopeless|empty|numb|lonely|lonelier|loneliness|invisible|cry|crying|cried|' +
    'tears|grief|grieving|heartbroken|heartbreak|devastated|broken|hurt|hurts|hurting|pain|painful|angry|furious|rage|' +
    'hate|irritated|irritates|frustrated|frustrating|resentful|anxious|anxiety|worried|worry|scared|afraid|panic|dread|' +
    'stressed|stressful|overwhelmed|ashamed|shame|guilty|worthless|failure|tired|exhausted|drained|burn(?:ed|t) out|' +
    'struggling|awful|terrible|horrible|worst|worse|bad|stuck|heaviness|heavy heart|feel(?:ing)? heavy|disappointed|disappointing|' +
    'sick of|laid off|got fired|messed (?:\\w+ )?up|a fight with|fighting with|argued|nightmares?|chest (?:is|feels) tight|' +
    'barely got out of bed|like a ghost|i miss (?:him|her|them)|rejected|ignored|unloved|bitter|embarrassed|regret|terrified|defeated|unbearable|humiliated|let everyone down|feel nothing|dreading|rough|worn (?:thin|out)|left behind|in the hospital|(?:hit|hits|yelled at|yells at|shouted at|shouts at|screamed at|threatened) me|want(?:ed)? to scream|can\'t sleep)\\b', 'g')
const LOSS = [
  new RegExp(`\\b${KIN} (?:has |had |just |suddenly )*(?:died|passed away|passed(?= *$| (?:last|this|in|on|yesterday|today)\\b)|is dead|is gone|was killed)\\b(?! laughing)`),
  /\b(?:he|she|they) (?:has |just |suddenly )*(?:died|passed away)\b(?! laughing)/,
  /\b(?:walked out on|left) (?:me|us)(?= *$)/,
  /\bput (?:my|our) (?:\w+ )?(?:dog|cat) down\b/,
  new RegExp(`\\b(?:lost|buried) (?:my|our|the(?= baby)) (?:\\w+ )?${KIN}\\b`),
  new RegExp(`\\bmiss (?:my|our) (?:late )?${KIN}\\b`),
  new RegExp(`\\b(?:${KIN}|he|she|they) (?:has |just )*left me(?= *$| (?:last|this|yesterday|today|after|and|for|again)\\b)`),
  /\b(funeral|miscarriage|widow(ed|er)?|divorced?|divorcing|breakup|we broke up|broke up with me|dumped me|love of my life is gone|lost the love of my life|(relationship|marriage) is over)\b/,
]
const LONELY = [
  /\b(lonely|lonelier|loneliness|invisible|isolated|left out)\b/,
  /\b(?:ate|eat|feel|feeling|felt|so|all|completely|and|sat|am|i'm) alone\b(?! time)/,
  /^ *alone (?:again|tonight|today|this)\b/,
  /\b(?:no one|nobody|not anyone) (?:\w+ )?(?:to talk to|called|calls|cares|texted|texts|asked|came|understands)\b/,
  /\bno friends\b/,
]
const TOGETHER = [
  new RegExp(`\\b(?:with|hugged|kissed|called|saw|met|visited) (?:my |our |an? |old |good |best )*(?:${KIN}s?|family|kids|children|friends)\\b`),
  /\b(we laughed|together tonight|together today|felt close|feel close|feel loved|felt loved|cuddled|cuddling)\b/,
]
const DRAINED = /\b(tired|exhausted|drained|no energy|burn(?:ed|t) out|worn out|can't sleep|didn't sleep|couldn't sleep|barely slept)\b/g
const CHARGED = /\b(energi[sz]ed|rested|refreshed|slept well|full of energy|recharged)\b/g

const NEGATED = /\b(?:not|never|no|no longer|nothing|neither|nor|hardly|barely|without|isn't|wasn't|don't|didn't|doesn't|can't|couldn't|won't|haven't|aren't|used to be|used to feel)(?: (?:feel|feels|feeling|felt|be|been|doing|going|seem|sleep|having|have|had|so|very|really|all|that|a|any|at|even|the|too|as|is|was))* *$/
const PAST = /\bused to (?:be|feel) *$/

// F45 (2026-12-30) · Whose feeling is it? "My mother is anxious" says nothing about the writer,
// and "I wish I were happy" is not joy.
const PEOPLE =
  `(?:${KIN}s?|kids|children|boys?|girls?|parents|family|boss|manager|coworker|colleague|neighbou?r|roommate|` +
  'client|customer|teacher|student|doctor|nurse|team|crowd|man|woman|people)s?'
export const OTHER = `(?:he|she|they|you|(?:my|our|his|her|their|your|the|an?|some) (?:\\w+ )??${PEOPLE})`
const STATE = '(?:is|are|was|were|has|have|had|feels?|felt|looks?|looked|seems?|seemed|sounds?|sounded|got|gets|cried|cries|says?|said)'
const ABOUT_OTHER = new RegExp(
  `^ *(?:and |so |because |while |then |today )*(?:${OTHER}(?: (?:really|just|still|always|also|often))* ${STATE}|(?:is|are|was|were|does|do|did) ${OTHER})\\b`)
export const FIRST_PERSON = /\b(?:i|i'm|i've|i'd|i'll|me|we|we're|us|myself|ourselves)\b/
// Words that judge a thing or a person rather than name a feeling: "My son is amazing" is the writer's joy.
const PRAISE = /^(?:wonderful|amazing|beautiful|lovely|great|good|perfect|gorgeous|fun|safe|awful|terrible|horrible|worst|bad|in the hospital)$/
const WORK_OF_ART = /\b(?:movie|film|song|book|novel|article|podcast|episode|documentary|poem)s?\b/
const NEXT_PERSON = new RegExp(`\\b(?:and|so|while|because|although|though)\\b(?= (?:i|i'm|i've|we|it|my|our|the|everything|nothing|${OTHER})\\b)`)

// Between the wish and the feeling only small words may stand, so "I need a good lamp" is not a wish to feel.
const SMALL = "(?: (?:i|i'm|to|be|were|was|am|could|can|just|really|so|a|bit|little|more|at|like|only|feel|feeling|felt))*"
const TO_FEEL = '(?: (?:be|being|were|was|am|i\'m|feel|feeling|felt))'
const WISHED = new RegExp(
  `(?:\\b(?:wish|hope|hoping|want|wanted|need|miss|missed|longing|long|if only|pretend|pretending|trying|try|act like|acting like|give anything|i should|i'm supposed)${SMALL}${TO_FEEL}` +
    `|\\bif only${SMALL}|\\b(?:want|need|miss)(?: (?:some|a little|a bit of|more))?(?= *$)` +
    `|\\b(?:when will|will|how do|how can|can|why can't) i (?:ever )?(?:feel|be)` +
    `|\\b(?:(?:thinks?|assumes?) (?:that )?i(?:'m| look| seem| feel)|says? (?:that )?i (?:look|seem)))(?: (?:so|really|just|at|a|little|bit|more|all))*(?: \\w+ and)? *$`)
const NOUN_WISH = /^(?:joy|peace|laughter|bliss|fun)$/
const ONCE = /^ (?:once|back then) *$/
const OVER = /^(?: \w+){0,3} (?:any ?more|any longer)\b/
const FINALITY = /\b(?:die|dying|death|dead|the end|end it|be over|goodbye|soon)\b/

export interface FeelingRead {
  score: number // -1 heavy · 0 says nothing · 1 light
  loss: boolean
  lonely: boolean
  together: boolean
  energy: number // -1 drained · 0 · 1 charged
}

function clean(raw: string): string {
  return raw.normalize('NFKC').toLowerCase()
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/\b(cannot|can not|cant)\b/g, "can't").replace(/\b(do not|dont)\b/g, "don't")
    .replace(/\b(did not|didnt)\b/g, "didn't").replace(/\bi am\b/g, "i'm")
    .replace(/[*_~"\u201c\u201d]/g, '')
    .replace(/\bgood (morning|night|evening|afternoon|luck|friday)\b|\bgreat (britain|dane)\b|\bbad ?ass\b/g, ' ')
    // Said with a negation, meant as its opposite.
    .replace(/\b(can't|couldn't|could not) be (happier|better|prouder)\b/g, 'happy')
    .replace(/\bnever (been|felt) (happier|better|prouder)\b/g, 'happy')
    .replace(/\b(nothing|never) (feels|felt) right\b/g, 'bad')
    .replace(/\bnot (ok|okay|alright|all right)\b/g, 'bad')
    .replace(/\bnot (bad|the worst)\b/g, ' ')
    .replace(/\bnot an? (?:single )?(worry|care)\b/g, 'calm')
    // F45: a compliment to a thing, and a weight that has lifted.
    .replace(/\bover the worst\b/g, 'relieved')
    .replace(/\b(?:happy|happier|fine|better) without me\b/g, "i'm left behind")
    .replace(/\b(?:good|great|bad) (?:question|idea|point|weather|timing)\b/g, ' ')
    .replace(/\bless (?:sad|anxious|worried|scared|afraid|stressed|overwhelmed|lonely|angry|tired|guilty|ashamed|depressed)\b/g, 'relieved')
    .replace(/\b(?:stopped|quit) (?:worrying|crying|panicking)\b/g, 'relieved')
    .replace(/\b(?:pain|anxiety|fear|panic|sadness|dread|worry|stress|heaviness) (?:is|has|was) (?:\w+ )?(?:gone|lifted|over|eased|faded)\b/g, 'relieved')
    .replace(/\b(laugh(?:ed|ing)?) (?:until|till|so hard) (?:i|we) cried\b|\bdied laughing\b/g, 'laughed')
}

interface Hits { plain: number; negated: number; past: number; wished: number; over: number }

/** Split hits by how they are said: plain, negated, past, only wished for, or over. */
function count(clause: string, words: RegExp, final: boolean, keep?: RegExp): Hits {
  const out: Hits = { plain: 0, negated: 0, past: 0, wished: 0, over: 0 }
  for (const m of clause.matchAll(words)) {
    if (keep && !keep.test(m[0])) continue
    // "I need to feel loved": the word itself carries the feel.
    const before = clause.slice(0, m.index) + (/^(?:feel|felt)/.test(m[0]) ? 'feel ' : '')
    const after = clause.slice((m.index ?? 0) + m[0].length)
    const wish = WISHED.exec(before)
    if (PAST.test(before) || (/\bi was(?: so)? *$/.test(before) && ONCE.test(after))) out.past++
    else if (NEGATED.test(before)) {
      const lifted = /\bno longer\b/.test(before) || (OVER.test(after) && !/\bcan't\b/.test(before))
      // "Not afraid anymore" is relief, unless the person also speaks of an end.
      if (lifted && !final) out.over++
      else out.negated++
    } else if (wish && (NOUN_WISH.test(m[0]) || !/^(?:want|need|miss) *$/.test(wish[0].trim()))) {
      // "I want to be good at chess" is a plan, not a feeling.
      if (!/^ at\b/.test(after) && (!PRAISE.test(m[0]) || /\bfeel/.test(wish[0]))) out.wished++
    } else out.plain++
  }
  return out
}

/**
 * Read one field. A negated light word is heavy; a negated heavy word says nothing.
 * F45: a light word that is only wished for is heavy, and another person's feeling is not the writer's.
 */
export function readFeeling(raw: string): FeelingRead {
  let sum = 0, charge = 0
  let loss = false, lonely = false, together = false
  const text = clean(raw)
  const final = FINALITY.test(text)
  for (const clause of text.split(/[.,;:!?\n]+|\bbut\b/)) {
    let praise = 0, felt = 0 // the writer's own feeling outranks praise for someone else
    for (const part of clause.split(NEXT_PERSON)) {
      const own = FIRST_PERSON.test(part)
      if (!own && WORK_OF_ART.test(part)) continue
      const other = !own && ABOUT_OTHER.test(part)
      const light = count(part, LIGHT, final, other ? PRAISE : undefined)
      const heavy = count(part, HEAVY, final, other ? PRAISE : undefined)
      const score = light.plain - light.negated - light.past - light.wished - light.over - heavy.plain - heavy.wished + heavy.over
      if (other) {
        praise += score
        continue
      }
      felt += score
      const up = count(part, CHARGED, final), down = count(part, DRAINED, final)
      charge += up.plain - up.negated - up.wished - up.over - down.plain
      if (LONELY.some((p) => p.test(part))) lonely = true
    }
    sum += felt || praise
    if (LOSS.some((p) => p.test(clause))) loss = true
    if (TOGETHER.some((p) => p.test(clause))) together = true
  }
  return {
    score: loss || (lonely && sum <= 0) ? -1 : Math.sign(sum),
    loss, lonely, together: together && !loss,
    energy: Math.sign(charge),
  }
}

/** The person's own words in a log. An answer's text may quote the question, so the answer wins. */
export function ownWords(l: Log): string {
  const m = (l.metadata || {}) as Record<string, unknown>
  if (l.event === 'emotional_checkin') return String(m.note || '')
  if (l.event === 'answer') return String(m.answer || l.text || '')
  return String(l.text || '')
}

export interface PersonRead {
  valence: number // -1..1
  energy: number // 0..100
  trajectory: EnergyState['trajectory']
  connection: EnergyState['romanticConnection']['connectionQuality']
}

/**
 * Read a person from their newest signals. Silence is not evidence: with nothing said about
 * feeling, energy stays at its baseline, valence at 0 and connection at 'present'.
 */
export function readPerson(logs: Log[]): PersonRead {
  const newest = [...logs].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  // Only what restores or drains the person. Writing to LOT® is not a cost.
  const state = analyzeEnergyState(
    newest.filter((l) => l.event === 'emotional_checkin' || l.event === 'self_care_completed'))

  const said = newest
    .filter((l) => l.event === 'note' || l.event === 'answer' || l.event === 'emotional_checkin')
    .map((l) => {
      const read = readFeeling(ownWords(l))
      const mood = l.event === 'emotional_checkin' ? CHECKIN_FEELING[String(l.metadata?.emotionalState)] ?? 0 : 0
      return { ...read, score: Math.max(-1, Math.min(1, read.score + mood)) }
    })
    .filter((r) => r.score || r.loss || r.lonely || r.together || r.energy)
    .slice(0, RECENT)

  // +1 in the divisor: one sentence never defines a person.
  const felt = said.filter((r) => r.score !== 0)
  const valence = felt.length ? felt.reduce((a, r) => a + r.score, 0) / (felt.length + 1) : 0
  const energy = Math.max(0, Math.min(100, state.currentLevel + 8 * said.reduce((a, r) => a + r.energy, 0)))

  const apart = said.filter((r) => r.loss || r.lonely).length
  const close = said.filter((r) => r.together).length
  const connection = apart > close ? 'disconnected' : close >= 3 && apart === 0 ? 'deep' : 'present'
  return { valence, energy, trajectory: state.trajectory, connection }
}
