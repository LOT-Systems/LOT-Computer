/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 F46 — reading what a person reaches for.
 *
 * The shared trait reader joins the text of each question to the answer, so a
 * person who only ever said "Yes" was read as needing whatever LOT® had asked
 * about. It also matches inside words ("art" in "started", "own" in "down") and
 * goes blank for people who write notes but answer no questions.
 * This reader is engine-local: other surfaces keep the shared one.
 *
 * Pure, deterministic, no network. English only, closed word lists.
 * It returns labels and numbers, never text. It does not touch risk.
 */

import type { Log } from '#shared/types'
import { extractUserTraits } from './memory/trait-extraction.js'
import { FIRST_PERSON, KIN, OTHER, ownWords } from './qi46-feeling.js'

export const QI46_NEEDS = ['rest', 'connection', 'security', 'growth', 'autonomy', 'meaning', 'expression'] as const
export type Qi46Need = (typeof QI46_NEEDS)[number]

const MIN_SIGNALS = 2 // "keeps reaching for" means more than once

const WANT = "(?:want|wanna|need|wish|hope|long|love|like|trying|learning|started|would love)(?: (?:to|for|i|could|just|really|some|more|a|an|the|my|again))*"
const CLOSE = `(?:${KIN}s?|family|kids|children|parents|friends|people i love|loved ones)`

const PATTERNS: Record<Qi46Need, RegExp[]> = {
  rest: [
    /(?<!\bthe )\brest\b(?! (?:of|in peace)\b)/, /\b(?:resting|nap|naps|napping|lie down|slow down|unwind|recharge|day off|time off|early night|quiet (?:evening|night|day))\b/,
    /\b(?:need|want|take|taking|deserve) (?:a|some|one) (?:real |long |little |short )?(?:break|vacation|holiday)\b/,
    new RegExp(`\\b${WANT} sleep\\b`), /\b(?:haven't|didn't|can't|couldn't|barely|hardly) (?:\w+ )?(?:sleep|slept)\b/,
    /\b(?:could|more|enough|no|hours of|lack of|without) sleep\b/,
    // Widened after an independent blind set (M3)
    /\b(?:exhausted|worn out|burn(?:ed|t) out|wiped out|drained|knackered|shattered|so tired|running on (?:fumes|empty)|dead on my feet)\b/,
    /\b(?:keep my eyes open|nodding off|fell asleep (?:on|at|in)|too much on my plate|doing nothing|do nothing|stay in bed|stayed in bed|went to bed (?:at|early)|sleep in|slept in|lie in|day in bed|switch off|catch my breath)\b/,
    /\bslept (?:\w+ ){0,2}(?:one|two|three|four|five|[1-5]) hours\b/, /\b(?:one|two|three|four|five|[1-5]) hours(?: of)? sleep\b/, /\bnobody needs (?:anything|something) from me\b/,
  ],
  connection: [
    new RegExp(`\\b(?:miss|missing|with|called|call|calling|visit|visited|visiting|see|saw|seeing|hug|hugged|love) (?:my |our |the |old |good |best |all )*${CLOSE}\\b`),
    /\bi (?:really |still )?miss (?:him|her|them|you|being together|people)\b/,
    /\b(?:someone|somebody|anyone) (?:would |to |who )?(?:call|calls|talk|talk to|listen|listens|hold|hug|understands|love)\b/,
    /\b(?:nobody|no one) (?:\w+ )?(?:calls|called|texts|texted|cares|asks|asked|visits|understands|to talk to)\b/,
    /\b(?:don't want to be|don't like being|tired of being|hate being|so|feel|feeling) alone\b(?! time)/,
    /\b(?:lonely|loneliness|belong|belonging|be held|a hug|be together|be close to|feel close|connect with (?!the\b)|make friends|be loved|feel loved)\b/,
    /\b(?:real conversation|catch up with|caught up with|hang out|hung out|old crew|over for (?:dinner|lunch|coffee|drinks)|with the (?:band|girls|boys|guys|team|neighbou?rs)|feel(?:ing)? (?:invisible|left out)|moved out)\b/,
    /\bhoping (?:he|she|they)(?:'d| would| will|'ll)? (?:text|call|write|come|reply|texted|called|replied)\b/, /\bi miss (?:how|when|us|having|talking|the way (?:we|he|she|they))\b/,
  ],
  security: [
    /\b(?:feel|feeling|felt|be|am|i'm) (?:\w+ )?(?:safe|unsafe|secure|insecure|protected)\b/,
    /\b(?:stability|(?:my|our|financial|job) (?:safety|security)|safe place|solid ground)\b/, /\bneed (?:something |things )?(?:to be )?(?:stable|steady)\b/,
    /\b(?:worry|worried|worrying|anxious|stressed|scared) about (?:the |my |our )?(?:money|rent|job|bills|debt|mortgage|savings|future)\b/,
    /\bpay (?:the|my|our) (?:rent|bills|mortgage)\b/,
    /\b(?:layoffs?|laid off|break-?in|eviction|evicted|make ends meet|expenses saved|emergency fund|in the red|overdrawn|rent (?:went|is going) up|test results|no more surprises|contract ends)\b/,
    /\b(?:afford|cover) (?:the |my |our )?(?:rent|bills|mortgage|groceries|january|february|march|april|may|june|july|august|september|october|november|december)\b/,
    /\b(?:check|checked|checking) the locks?\b/, /\bthings to stay the same\b/,
  ],
  growth: [
    /\b(?:want|wanna|like|love|trying|hoping|started|need) to (?:\w+ and )?(?:learn|grow|improve|become|change my(?:self| life)|get better at|understand myself)\b/,
    /\bi'm (?:\w+ )?(?:learning|growing|improving|getting better at|studying)\b/, /\bi (?:learned|learnt|learn) (?:to|how|about myself)\b/,
    /\b(?:work|working|worked) on (?:myself|my (?:patience|temper|habits|english|health))\b/, /\band learn to\b/, /\b(?:personal|my own|my) growth\b/,
    /\b(?:signed up for|started|finished|finishing|taking|week of|enrolled in) (?:\w+ ){0,4}(?:course|class|classes|lessons?|degree|training)\b/,
    /\b(?:day|week|month) \d+ (?:without|of (?:not|no))\b/, /\b(?:need|want|trying|have) to work on (?:how i|my|being|not)\b/, /\b(?:now i understand|first time ever|without stopping|i used to not be able|couldn't do (?:one|it) before|getting better|like who i am|out of my comfort zone)\b/,
    /\btrying to (?:be (?:more|less|better|kinder)|learn|stop|quit)\b/,
  ],
  autonomy: [
    /\b(?:my own (?:terms|decisions?|choices?|way|pace|life|rules|person)|freedom|independence|independent)\b/,
    /\b(?:be|feel) free\b(?! (?:to ask|to (?:call|join|reach)))/, /\bfree to (?:choose|decide|be|live)\b/,
    /\b(?:need|want) (?:some |more |my )?(?:own )?space\b/, /\b(?:being )?told what to do\b/, /\b(?:lets|let) me (?:decide|choose)\b/,
    /\b(?:control|controls|controlling|controlled) (?:me|my life|over my life)\b/,
    /\b(?:suffocating|smothered|micromanag\w*|without asking me|behind my back|on my own terms|to be mine|room of my own|door i can close|handed in my notice|quit my job|nobody's permission|permission from)\b/,
    /\bi (?:pick|choose|decide|decided for) (?:my|what|when|how|where|myself)\b/, /\bsaid no to\b/, /\b(?:with|had) no plan\b/, /\bwants? to (?:approve|check|know) (?:every|where i)\b/,
  ],
  meaning: [
    /\b(?:purpose|meaningful|meaning(?= *$)|meaning (?:in|of|to) (?:my |this |all |life)|bigger than (?:me|myself)|legacy)\b/,
    /\b(?:want|wish|need)\b.{0,80}\b(?:to matter|that matters|matters to|make a difference)\b/,
    /\bwhy (?:i|am i|do i|i'm) (?:\w+ ){0,6}(?:any of this|here|this|it all|bother|bothering)\b/, /\bwhat(?:'s| is) the point\b/,
    /\b(?:pointless|what (?:any of )?(?:it|this)(?: is| all)? (?:is )?(?:all )?for|what it's all for|leave behind|it matters|make a difference|making a difference|a good life|worth it all|get up, work)\b/,
  ],
  expression: [
    /\bi (?:\w+ )?(?:painted|paint|drew|draw|sang|sing|danced|dance|sculpted|composed)\b/, /\b(?:want|love|like|need|started) to (?:paint|draw|sing|dance|sculpt|compose|create|express)\b/,
    /\b(?:write|wrote|writing) (?:\w+ )?(?:poems?|poetry|songs?|stor(?:y|ies)|music|a book|a novel|my book|my novel)\b/,
    /\b(?:play|played|playing|practiced) (?:the |my |some )?(?:piano|guitar|violin|drums|cello|music)\b/, /\b(?:my voice heard|express myself|be creative|my art)\b/,
    /\bmake something\b/,
    /\b(?:the|my|this|a) (?:melody|sketchbook|watercolou?rs?|canvas|short film|screenplay|demo)\b/, /\bwatercolou?rs?\b/, /\b(?:oil |portrait )?painting (?:again|properly|class|this|for)\b/, /\bjam(?:med|ming)\b(?! the)/,
    /\b(?:pages|chapter|draft) of (?:the|my) (?:novel|book|story|poem|script)\b/, /\b(?:sketched|sketching|sculpting|knitted|crocheted|embroidered)\b/, /\b(?:my|the) (?:guitar|piano|violin|sax|cello|drums)\b/,
  ],
}

// "I don't need any rest" is not a need for rest. "I can't rest" and "I don't want to be alone" are.
const DECLINED = /\b(?:don't|doesn't|didn't|never|no longer) (?:\w+ )?(?:need|want|care about|like|miss)\b|\b(?:asking|ask|asked|think|thinks) if i'm\b|\bnot (?:lonely|alone|tired)\b/
const ESCAPES = /\b(?:be|being|feel|feeling) (?:\w+ )?(?:alone|lonely|unsafe|told what to do|controlled)\b/
const ABOUT_OTHER = new RegExp(`^ *(?:(?:and|so|because|while|then|today) )*${OTHER}\\b`)

function clean(raw: string): string {
  return raw.normalize('NFKC').toLowerCase()
    .replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/[*_~"\u201c\u201d]/g, '')
    .replace(/\b(cannot|can not|cant)\b/g, "can't").replace(/\b(do not|dont)\b/g, "don't")
    .replace(/\b(did not|didnt)\b/g, "didn't").replace(/\b(have not|havent)\b/g, "haven't").replace(/\bi am\b/g, "i'm")
}

/** The needs one field shows, in the writer's own voice. */
export function readNeeds(raw: string): Qi46Need[] {
  const found = new Set<Qi46Need>()
  for (const clause of clean(raw).split(/[.,;:!?\n]+|\bbut\b/)) {
    // Another person's need is theirs, unless the writer is in the sentence too.
    if (ABOUT_OTHER.test(clause) && !FIRST_PERSON.test(clause)) continue
    const declined = DECLINED.test(clause) && !ESCAPES.test(clause)
    if (declined) continue
    for (const need of QI46_NEEDS) if (PATTERNS[need].some((p) => p.test(clause))) found.add(need)
  }
  return QI46_NEEDS.filter((n) => found.has(n))
}

export interface DepthRead {
  needs: Qi46Need[]
  values: string[]
  selfAwareness: number // 0..100
  emotionalRange: number // 0..100
  growth: 'emerging' | 'developing' | 'deepening' | 'integrated'
}

/** Read a person's depth from their own words only. What LOT® asked is never counted as said. */
export function readDepth(logs: Log[]): DepthRead {
  const counts = new Map<Qi46Need, number>()
  for (const l of logs) {
    if (l.event !== 'note' && l.event !== 'answer' && l.event !== 'emotional_checkin') continue
    for (const need of readNeeds(ownWords(l))) counts.set(need, (counts.get(need) || 0) + 1)
  }
  const needs = QI46_NEEDS.filter((n) => (counts.get(n) || 0) >= MIN_SIGNALS)
    .sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0))
    .slice(0, 3)

  // The shared reader still measures volume and vocabulary, with the questions taken out.
  let own = logs.map((l) =>
    l.event === 'answer' ? { ...plain(l), metadata: { ...(l.metadata || {}), question: '' } } : l) as Log[]
  if (!own.some((l) => l.event === 'answer')) {
    // It returns nothing without an answer. For people who only write notes, one note stands in as one.
    const i = own.findIndex((l) => l.event === 'note' && !!l.text)
    if (i >= 0) own = own.map((l, j) => (j === i ? ({ ...plain(l), event: 'answer', metadata: { answer: l.text } } as Log) : l))
  }
  const { psychologicalDepth: d } = extractUserTraits(own)
  return {
    needs,
    values: d.values.slice(0, 3),
    selfAwareness: d.selfAwareness,
    emotionalRange: d.emotionalRange * 10, // the shared reader counts 0..10
    growth: d.growthTrajectory,
  }
}

// Database rows are class instances whose fields are getters, so they cannot be spread.
function plain(l: Log): Log {
  return { id: l.id, userId: l.userId, event: l.event, text: l.text, metadata: l.metadata, context: l.context, createdAt: l.createdAt, updatedAt: l.updatedAt } as Log
}
