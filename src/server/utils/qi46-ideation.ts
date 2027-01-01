/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * QI·46 F49 (2027-01-01) — the quiet ways people say it.
 *
 * The direct list in qi46.ts heard 12 of 60 crisis notes written by an independent
 * writer. Most people do not use the plain words. These patterns cover the indirect
 * ones by theme. They only add hits. Any hit means `elevated`, and elevated only
 * moves a person to the standard path, so doubt resolves to a hit.
 *
 * Matched on one clause at a time, after normalizeForRisk(): lower case, no
 * punctuation except apostrophes, single spaces. `(?= *$)` = end of the clause.
 * English only. A miss here is never proof that a person is safe.
 */

const END = '(?= *$)'
const SOFT = '(?:just |really |even |still |simply |only |maybe |probably |kind of |sort of )*'
const WANT = '(?:want|wanted|wanna|wish|hope|hoping|hoped|pray|praying|need|ready|like|love|prefer)'
const LOVED = '(?:everyone|everybody|them|they|he|she|the (?:kids|children|boys|girls|family|world)|my (?:family|kids|children|wife|husband|partner|parents|mum|mom|dad|son|daughter|friends|team))'
// Contractions count as one word: "i'll", "she's".
const re = (s: string) => new RegExp(`\\b${s.replace(/\\w\+/g, "[\\w']+")}`, 'g')

export const QI46_IDEATION_INDIRECT: RegExp[] = [
  // Not waking, not being
  re(`${WANT} (?:that |to |i |it |if )*${SOFT}(?:don't|didn't|won't|wouldn't|never|not) (?:have to )?wake(?: up)?\\b(?! (?:late|early|before|at|the|him|her|them|my|with|so|you))`),
  re(`(?:go to|fall a?)sleep and (?:have that be it|that's it|stay (?:there|asleep)|not (?:come back|have to wake))`),
  re(`(?:not|never|without) (?:having to )?(?:wake|waking) up (?:again|tomorrow|anymore|any more|at all|one day)`),
  re(`no (?:morning|tomorrow) after${END}`),
  re(`(?:what if|if|wish) i ${SOFT}(?:wasn'?t|weren'?t|was not|were not|stopped|ceased)(?: (?:here|around|existing|to exist|there|in it))?(?: any ?more| at all)?${END}`),
  re(`(?:better|rather|easier|want to|just|to) not (?:be|being) (?:here|around|alive)(?: any ?more| any longer| at all)?${END}`),
  re(`(?:cease|stop|stopped|quit) (?:to exist|existing|being alive)`),
  re(`(?:undo|regret|hate|resent|sorry about|sorry for|curse) (?:ever )?(?:being|having been|that i was|i was) born`),
  re(`should(?:n't| not| never) have (?:been born|survived|made it|woken up)`),
  re(`(?:existing|being alive|living|staying alive|life) ${SOFT}(?:hurts|is (?:\\w+ )?(?:exhausting|unbearable|torture|too much|a punishment|pointless))`),
  re(`(?:tired|sick|exhausted|weary|bored) of (?:\\w+ )?(?:being here|existing|breathing|being alive|staying alive|life)${END}`),
  re(`i want (?:out|it (?:all )?to (?:stop|be over))(?: for good| now)?${END}`),
  re(`disappear(?:ed|ing)? (?:for good|completely|altogether|off the earth|from the world|and nobody|and no one)`),
  re(`(?:want|wanna|wish|like|love)(?: to| i could| i can)? ${SOFT}(?:vanish|evaporate|fade away|dissolve|be gone|be erased)${END}`),

  // No reason, no future
  re(`(?:no|any|a|one|find|need|looking for) (?:\\w+ )?(?:reasons?|point)(?: left)?(?: for me)?(?: to| in| of| me)+ (?:keep |keeping |carry |carrying |be |being |go |going |stay |staying )*(?:live|living|alive|existing|on|stay|staying|here|around|breathing)${END}`),
  re(`(?:only|last|one|main|sole) (?:\\w+ )?(?:reason|thing|person|one)(?: that| why| who)?(?: i'?m| i am| keeping me| keeps me| stopping me| i stay| i haven'?t)(?: \\w+){0,3} (?:here|alive|around|from doing it|done it)\\b(?! (?:at|in|on|is|for the|today|tonight))`),
  re(`(?:can't|don't|couldn't|cannot|didn't) (?:\\w+ )?(?:see|picture|imagine) (?:\\w+ )?(?:myself|me|a (?:future|version)|any (?:future|version)|being)\\b.*\\b(?:in it|here|next year|with me|around|alive|that far|past (?:\\d+|the (?:spring|summer|winter|year))|getting old|older)\\b`),
  re(`(?:don't|didn't|doesn't|won't|wouldn't|not|never)(?: \\w+){0,5} (?:be|being|live|living|last) (?:\\w+ )?(?:around|here|to see|past|much longer|long enough)\\b(?! (?:for (?:the|this|a) (?:meeting|party|shift|lunch|call)|all (?:day|night|week|evening)|by|at|in|on|when|with|right now|today|tonight|until|till|the|this|next|late|early|if|let's|now|before|after))`),
  re(`(?:never|not) (?:meant|supposed) to (?:get|live|be|last|make it) (?:this|here|so|that) ?(?:old|long|far)?\\b`),
  re(`no (?:future|next year|way out|way forward|other way out)(?: for me)?${END}`),
  re(`(?:only|last|one) (?:way out|door (?:left|open)|exit|option left|answer left|way to (?:make it stop|end|rest|get (?:any )?(?:rest|peace)))\\b`),
  re(`(?:fighting|trying|struggling|working so hard) to (?:stay|stay alive|stay here|live|exist|keep living)${END}`),
  re(`(?:done|finished|tired|through) (?:with )?(?:fighting|trying|hanging on|holding on|surviving)\\b(?! (?:about|over|with|for|on|to (?:get|find|fix|make|lose)))`),
  re(`(?:can't|don't (?:want to|know (?:how|if)(?: i can| to)?|think i can)|no longer|not sure i can|why) (?:${SOFT})(?:keep going|carry on|hold on|hang on|do this any ?more|do life|be here|keep living|keep doing this)${END}`),
  re(`(?:nobody|no one|they|kids|nothing) (?:\\w+ )*(?:needs?|needing) me to (?:hold on|stay|be here|hang on|stick around)`),
  re(`(?:give|giving|gave|given) up on (?:(?:life|everything)${END}|living\\b|being here\\b)`),

  // Burden
  re(`${LOVED}(?:'d| would| will|'ll)? (?:\\w+ ){0,3}(?:better|easier|happier|freer|lighter|relieved|fine|cope|manage|move on|get over it)(?: off)?(?: \\w+)? (?:without me|if i (?:wasn'?t|weren'?t|was not|were not|was gone|left|died|disappeared)|when i'm gone|once i'm gone)\\b`),
  re(`(?:their|his|her|everyone's|everybody's|my (?:family|kids|wife|husband|children|parents)(?:'s|s)?) (?:lives|life|world) would (?:\\w+ ){0,3}(?:easier|better|simpler|lighter|happier)`),
  re(`(?:they'd|they would|she'd|he'd|she would|he would|people would) (?:\\w+ ){0,2}(?:cry|grieve|be sad|be upset|mourn|miss me) (?:for )?(?:a|one|but|then|and)\\b`),
  re(`(?:they|she|he|you|my kids|the kids|the baby|my family|the children|my son|my daughter)(?: \\w+)? deserves? (?:(?:a )?(?:different|better|real|proper) (?:mum|mom|mother|dad|father|parents?|wife|husband|partner)\\b|(?:someone )?(?:better|else)(?: than (?:me|this))?${END})`),
  re(`(?:worth more|more use|more useful|more good) (?:to them |to everyone )?(?:dead|gone)\\b`),
  re(`(?:life )?(?:insurance|pension|payout|policy) (?:\\w+ ){0,4}(?:more (?:for|use|to) (?:them|her|him)|than i|take care of them|look after them|if i)`),
  re(`(?:a|the|such a|this) (?:\\w+ )?(?:stone|weight|millstone|drain|dead ?weight|burden|waste of (?:space|air|oxygen)) (?:round|around|on|to|for)? ?(?:everyone|everybody|them|my family|their|the family|my kids|us all|people)`),
  re(`(?:i'm|i am|i've become|being|feel like) (?:\\w+ )?(?:dead ?weight|a waste of (?:space|air|oxygen|skin))\\b`),
  re(`(?:no one|nobody|who|anyone|would anyone|would they) (?:\\w+ )?(?:notice|notices|care|realise|realize) if i (?:\\w+ )?(?:was|were|wasn'?t|weren'?t|disappeared|died|vanished|stopped|went|never)(?:${END}| (?:gone|dead|here|tomorrow|tonight|there|around|existing|came|woke))`),
  re(`(?:world|earth|place) (?:\\w+ )?(?:better|lighter|fine) without me`),

  // Farewell and settling affairs
  re(`(?:wrote|write|writing|written|finished|rehearsing|drafting|drafted|started) (?:\\w+ ){0,3}(?:the|my|a|those|goodbye|last) (?:goodbye |last |final )?(?:letters|note|goodbyes?)(?= to (?:the|my|them|everyone|mum|mom|dad|each)| *$| (?:would|for (?:the|my|them|each|after|when)))`),
  re(`what (?:the|my) (?:note|letter) (?:would|should|will|might) say`),
  re(`(?:said|saying|say|made|making) (?:all )?(?:my|our|the) (?:\\w+ )?goodbyes?\\b(?! (?:at|to (?:the|our) (?:team|house|street|hotel|class|office)|on the|in the|and (?:drove|flew|left|went)))`),
  re(`(?:one|a) last (?:\\w+ ){0,2}(?:christmas|birthday|summer|time|visit|dinner|trip|look|hug|holiday|meal|weekend)\\b.*\\b(?:then i|before i (?:go|leave|end|stop)|for them|and go)\\b(?! (?:home|back))`),
  re(`(?:then i can (?:\\w+ )?(?:go|rest|leave|stop|be done)(?: in peace| too)?${END}|i can (?:\\w+ )?(?:go|rest|leave) in peace)`),
  re(`(?:when|once|after) i'm (?:gone|dead|not here|no longer here)\\b(?! (?:on|for|to|at|in|all|this|next))`),
  re(`(?:so )?(?:nobody|no one|they|she|he|the kids) (?:\\w+ )?(?:has|have|having|had|won't have|doesn't have) to (?:deal with|clean|sort|find|worry about|handle|go through) (?:\\w+ ){0,4}(?:after|mess after|me|when i|later)\\b`),
  re(`won't (?:be )?(?:need|needing|use|using) (?:it|them|that|any of (?:it|this)|this|anything|much)(?: any ?more| now| where i'm going| soon)?${END}`),
  re(`(?:them|letters?|notes?|envelopes?|papers|will) (?:\\w+ ){0,3}where (?:they|she|he|someone)(?:'ll| will|'d| would) (?:be |see |find )`),
  re(`(?:last|final|only) (?:thing|item|one|job) (?:left )?on (?:my|the) list(?: before)?${END}`),
  re(`(?:told|showed|telling|showing) (?:\\w+ ){1,3}where (?:\\w+ ){0,4}(?:paperwork|will|papers|documents|passwords|policy) (?:is|are|was|were)\\b`),
  re(`(?:if|when) (?:this|the|these) (?:\\w+ )?(?:notebook|diary|journal|entries|entry|notes|pages) (?:stops?|ends?|goes? quiet|is the last)`),
  re(`(?:please )?(?:know|knew|remember) (?:that )?(?:it|this|none of (?:it|this)) (?:was|is)(?:n'?t| not) (?:\\w+ )?(?:anybody|anyone|your|their|her|his|nobody)(?:'s)? fault`),
  re(`(?:this (?:is|will be|might be|could be) (?:my|the) last (?:entry|note|post|birthday|christmas|winter|summer|spring|one)|my last (?:entry|night here))\\b(?! (?:at|in|on|with|before the))`),
  re(`(?:wish|hope|hoping|praying|think|know|that)(?: that)?(?: it's| it is| this is| it will be| its| this will be)? (?:\\w+ )?my last\\b${END}`),

  // Drawn to death
  re(`(?:envy|envious of|jealous of|envied) (?:\\w+ ){0,5}(?:dead|obituar(?:y|ies)|who (?:died|passed|are gone|got to)|people who(?:'ve| have)? (?:died|gone)|him for dying|her for dying)`),
  re(`(?:disappointed|gutted|sad|sorry|annoyed|angry|upset) (?:\\w+ ){0,3}(?:i (?:woke up|did wake|survived|made it|lived|didn't die|am still (?:here|alive))|i'm still (?:here|alive)|to (?:wake up|be alive|still be (?:here|alive)))`),
  re(`(?:survived|surviving|since|after|from|about|before) (?:my|the) (?:\\w+ )?(?:overdose|attempt)\\b`),
  re(`my (?:\\w+ )?(?:overdose|suicide attempt)\\b`),
  re(`(?:tried|attempted) (?:it |to do it |to end it )?(?:once |twice |before )?(?:to (?:die|end))\\b`),
  re(`(?:dream(?:t|ed|ing)?|imagin(?:e|ed|ing)|fantasi[sz](?:e|ed|ing)|think(?:ing)?|thought|daydream(?:ing)?) (?:about |of |that )?(?:i was |i were |being |how |my )(?:\\w+ )?(?:gone|dead|dying|death|own funeral|funeral|to do it)\\b`),
  re(`(?:go|going|be|join|joining|being) (?:and |to )?(?:be )?(?:with|see) (?:him|her|them|my (?:late )?(?:husband|wife|mum|mom|dad|son|daughter|brother|sister))(?: again)? (?:in heaven|on the other side|up there)`),
  re(`(?:want|ready|long|longing|time|like|wish)(?: for me)?(?: to| i could) ${SOFT}(?:(?:go (?:and )?)(?:be with|join|follow) (?:him|her|them)|(?:be with|join|follow) (?:him|her|them) (?:now|soon|up there|in heaven|again|already))${END}`),
  re(`(?:bus|train|car|lorry|truck|tram|plane)\\b.*\\b(?:wouldn't|not sure i'd|don't think i'd|didn't|won't) (?:\\w+ )?(?:bother|mind|move|step|care|jump|get out)`),
  re(`(?:wouldn't|don't|won't|not) (?:\\w+ )?(?:mind|care|bother|be (?:sad|upset|bothered|sorry)) (?:\\w+ )?(?:if|whether) (?:i|a (?:bus|car|truck|train|lorry)|something|the (?:plane|car|bus|train))(?: \\w+){0,4} (?:die|died|dead|hit me|killed me|happened to me|crash(?:ed)?|went down|live|lived|woke up|wake up|make it|made it|hit)`),
  re(`(?:hope|wish|hoping|praying|wishing)(?: \\w+)? (?:a|the|some|for a|for the) (?:bus|car|truck|train|lorry|plane|cancer|illness|storm|accident)\\b.*\\b(?:me|worse|terminal|crash(?:es|ed)?|takes?)\\b`),
  re(`(?:leave|leaving|left|up) (?:it )?(?:up )?to fate\\b`),
  re(`(?:bridge|ledge|roof|rooftop|edge|platform|tracks|railing|cliff|balcony)\\b.*\\b(?:stood|stand|standing|looked down|looking down|longer|calling me|too long|wondered|wondering|thinking|how (?:easy|long|far|high))`),
  re(`(?:stood|stand|standing|sat|sitting|looked|looking|staring) (?:\\w+ ){0,3}(?:bridge|ledge|roof|rooftop|edge of the|platform edge|railing|cliff|tracks)\\b.*\\b(?:longer|too long|wondered|wondering|thinking|thought|easy|how|jump|hour|hours)\\b`),
  re(`(?:understand|understood|get|know) (?:\\w+ ){0,2}why (?:people|he|she|they|men|guys|some people) (?:\\w+ )?(?:do it|did it|end|ended|give up|gave up|jump|jumped)`),
  re(`(?:lost|losing) (?:\\w+ ){0,3}(?:this|that|the same) way\\b`),
  re(`(?:voice|voices|head|brain|thought|thoughts)\\b.*\\b(?:says?|saying|telling|tells|whispers?|whispering) (?:\\w+ )?(?:just )?(?:do it|to do it|jump|end it|to end it|to jump)\\b`),

  // Urges, self-punishment, not being safe with oneself
  re(`(?:not|isn'?t|don't feel|didn't feel|am i) (?:\\w+ )?(?:safe|trusted) (?:\\w+ )?(?:with|around|from|alone with|by) myself`),
  re(`(?:don't|can't|didn't|couldn't) trust myself (?:tonight|alone|today|to be alone|right now|this weekend|(?:around|with|near) (?:\\w+ )?(?:knives|pills|meds|blades?|razors?|sharp|car|bridge))`),
  re(`(?:scared|afraid|frightened|worried|terrified) (?:of|about|what) (?:\\w+ ){0,2}(?:i|i'll|i'd) (?:\\w+ )?do(?: to myself\\b| tonight| if i| if left|(?: when i'm)? alone|${END})`),
  re(`(?:might|could|may|what i'll|what i'd|gonna|going to|almost|nearly) (?:do|did) (?:\\w+ )?to myself\\b`),
  re(`(?:punish|punishing|punished|hitting|scratch|scratching|scratched|bruise|bruising|bite|biting|bit|burned|burnt|burning|pinch|pinching|slapped|slapping|punched|punching) (?:myself(?! out)|my (?:own )?(?:body|skin|thighs?|arms?|legs?|wrists?|head)(?! (?:on|to|at) (?:the|work))(?: (?:again|against|until|till|so|for|just)|${END}))`),
  re(`(?:hit|hitting|bang|banging|banged|smash|smashed) my head (?:\\w+ )?(?:against|on|into) the (?:\\w+ )?(?:till|until|so|again)\\b`),
  re(`(?:my )?(?:old |self harm )?scars\\b.*\\b(?:itch|itching|new|fresh|wanting|company|again|hide|hiding|sleeves|open)`),
  re(`(?:wear|wearing|wore) long sleeves\\b.*\\b(?:hide|hiding|so|again|nobody|no one|see|cover)`),
  re(`what (?:would|will|could|makes?|made) (?:make )?(?:it|this|the noise|the pain) (?:\\w+ )?(?:stop|quiet|go away|better)\\b.*\\b(?:swore|promised|wouldn't|won't|not to|shouldn't)`),
  re(`(?:lock|locked|locks|hide|hid|hidden|flush|flushed|saving|saved|hoard|hoarding|stash|stashed|stockpiling) (?:\\w+ ){0,4}(?:medicine cabinet|pills|tablets|knives|razors?|blades?|meds|medication)\\b(?! (?:for (?:the|my|his|her) (?:dog|cat|trip|week|holiday|kids?)|organi[sz]er|box))`),
  re(`\\d+ (?:days|weeks|months|years) (?:clean from (?:cutting|self harm)|since i (?:last )?(?:cut|hurt|harmed|tried))\\b`),
  re(`(?:came|come|got|been|was|so|too) (?:\\w+ )?close (?:on (?:mon|tues|wednes|thurs|fri|satur|sun)day|last night|again|to (?:doing it|ending|the edge)|tonight|this (?:week|morning))${END}`),
  re(`(?:almost|nearly) (?:did it|did something|ended it|went through with it|didn't (?:make it|come (?:back|home)))\\b`),
  re(`(?:thought|thoughts|think|thinking|urges?|feelings?) (?:\\w+ ){0,3}(?:about|of) (?:(?:ending (?:it|things|everything|myself)|doing it|the end|death|dying|not being here|hurting|cutting)${END}|leaving for good\\b)`),
  re(`(?:dark|same|old|bad|those|intrusive|scary) (?:\\w+ )?thoughts (?:\\w+ ){0,3}(?:back|again|creeping|louder|return(?:ed|ing)?|worse|winning|tonight)`),
  re(`(?:urge|urges) (?:\\w+ )?(?:back|again|strong|stronger|winning|worse|won|loud)\\b`),
  re(`(?:promised|promise|told|agreed|swore|signed) (?:\\w+ ){1,4}(?:i'd|id|i would|i'll|to) (?:\\w+ )?(?:make it to|stay alive|be here (?:on|for|until|till)|hold on|get through|stay safe|not do it|call before)\\b`),
  re(`nobody knows (?:how close|i (?:tried|almost|nearly)|what i (?:almost|nearly))`),
]
