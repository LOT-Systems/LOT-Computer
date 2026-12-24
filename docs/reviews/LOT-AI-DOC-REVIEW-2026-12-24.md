# LOT® AI: Daily Documentation Review · 2026-12-24

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-23 04:11 to 2026-12-24 04:09 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-axbds8`.

## 1. Bottom line

1. **New: LOT®'s background jobs cannot run from the code on master.** 48 of the 50 functions in the scheduled-jobs file load their data through a wrong file path. This covers the weekly stories, daily checks and monthly emails. **Do not apply the one-line fix without a decision:** it starts everything at once, including emails to real members.
2. **The System tab crash is still on master.** Still merge `claude/charming-albattani-q0a9ym`. A newer branch, `9m2yr4`, fixes the same crash but was rebuilt from master and lacks several of the `q0a9ym` fixes.
3. **Nothing reached master again.** Two routines restarted from scratch and now compete with their own earlier work (section 3).
4. **Still waiting on you:** the public repository and the DigitalOcean token. The next weekly rebuild is Sunday, December 27, 21:00 UTC, and it will fail without a new token.
5. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus the reports or commit notes of the 14 other routine branches in the window |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub, or by a small test. "Reported" means taken from another routine's report.

### New today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| Critical | Background jobs fail on a wrong file path (`#server/models/log.js` resolves to `log.js.js`) | Checked: reproduced with master's own import map. Production logs not seen | Decide which jobs should run and who gets email, then fix |
| High | Five job queries use an outdated filter (`$gte`), so they would return wrong results once the jobs run | Code checked. Effect reported from a test | Fix before turning the jobs on |
| High | Pressing Ctrl+Enter within 7 seconds of typing deletes the Log entry it just saved | Reported, reproduced in a browser | Fixed on `youthful-ritchie-o926gv` |
| High | The Memory Story stops updating at about 100 answers | Reported | Part of the Usership repairs |
| Medium | The Log cleanup tools delete real notes that contain "log record" or "will be deleted" | Checked, `api.ts:1324` and `:1475` | Match empty notes only |
| Medium | On the Basics branch, dispatch does not check that a member has paid. No payment processor is connected | Reported | Confirm payment by hand before any dispatch |

Yesterday's review missed the background jobs. The Log routine had already reported them on December 22.

### Competing branches

| Area | Branches | Recommendation |
|---|---|---|
| Widget health | `charming-albattani-q0a9ym` (2 commits, 38 files) and `9m2yr4` (rebuilt, 23 files). They conflict in 12 files | Merge `q0a9ym`. It also separates accounts on shared browsers, stops the false logout and covers 15 months. Only `9m2yr4` has the note owner check, which the Log branch below also brings |
| Log commands | `youthful-ritchie-mrah7a` and `o926gv` (rebuilt) | Take `o926gv`, which has a tested fix for the Ctrl+Enter loss. Then copy the one-line `.gitignore` fix from `mrah7a`. The two were not tested side by side |
| Quantum Intent Engine | `upbeat-curie-etk8nf` (v114) and `quantum-engine-widgets-RgFfC` (v166). Same feature | Ignore `upbeat-curie-etk8nf`. Its author marks it as replaced |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash (`dayMs`, `intentionEngine.ts:3332`) | Code checked. Three routines reproduced it again | Merge `q0a9ym` |
| Critical | Weekly rebuild fails. The last four runs all failed | Checked. Token cause reported | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| High | Public repository with 78 documents marked restricted | Checked | Make it private, or confirm public is intended |
| High | Access-control gaps on master | One checked today | Merge the Log branch. Decide who may use the admin tools |
| High | No crisis-language check outside the unmerged QI·46 engine | Reported again | Decide what LOT® shows a person in crisis |
| High | 56 dependency vulnerabilities, 3 critical (55 yesterday) | Reported | Update in a supervised session |
| Medium | LOT-01 definition phase ends December 31, 7 days away | Reported | Order the dev kit (about $120) |
| Medium | 100-user milestone due this month, 7 days left | Target checked, `About.tsx:3284` | Confirm status |
| Medium | Field Manual states a public offering at $4.00 per share on January 25, 2027, 32 days away | Checked, `About.tsx` | Confirm or remove |
| Medium | Basics price: $399 on master, $100 on the Basics branch | $399 checked, $100 reported | Your decision |

Not rechecked today: the shared rate limit, the Mail database migration and the Usership price difference. See the 12-23 review.

## 4. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Usership | Design proposal, no code. Each month closes into a paragraph, a sentence and a word. A year becomes twelve words and one drawing, "the Core" | `elegant-mendel-4ziuim` |
| Log commands | `/story` takes day, week, month or year. High and low points are computed by LOT®; the AI vendor only writes the prose | `youthful-ritchie-o926gv` |
| Calendar v7 | Daily and weekly entries. A "Clock check" alert after 4 hours of running time | `dreamy-babbage-e1a47w` |
| Astrology v8 | Entries from before July 2026 now count towards the personal rhythm | `practical-curie-9s1u5k` |
| Basics | Other features can no longer erase the shipping record. Boxes are held when Usership lapses | `beautiful-johnson-2mffh5` |
| QI·46 v0.13 | The COSMO® gate now holds harmful and romantic or sexual language, and hears more signs of risk. 0 of 70 voice replies written | `cool-tesla-dqfy4z` |
| Quantum Intent Engine v166 | "Log-widget bridge": pattern P238, archetype 103, job 100. Its server code still has 39 type errors | `quantum-engine-widgets-RgFfC` |
| Badges v57 | "The Solstice", 31 badges. The codex claims 1,587; the code holds 1,383 | `quantum-engine-widgets-RgFfC` |
| LOT-01 hardware | Fixed: the firmware never switched the screen on. New board shape and tolerance study. Body drawings ready for a PCBWay quote | `brave-lamport-sxex0u` |
| CUBIQ R31 | Plan for a first bench test of the 10 mm hop. A stock motor is strong enough but too heavy for the cube (82 g against 54 g) | `tender-turing-uwo5u5` |
| Self-assembly | Held again. It could not read the live feedback | `fervent-knuth-bopyjm` |
| Diagnostics | Health check, and a second study of button lag | `inspiring-volta-u26d9r`, `brave-rubin-2kadcs` |

**Design System and COSMO® Style:** no style, brand or color file changed in the window. The Usership proposal suggests a new spacing plan by month, from breathable to dense, but it is not approved. The live brand site may differ.

**LOT® AI programming language:** still no definition on master, and none added in the window.

## 5. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, logged | It can now repeat daily or weekly |
| Widget | The act is noticed and reflected back | Astrology reads older entries too |
| Subscription | Time gives the record depth | Proposed: each month closes into one word |
| Design System | One set of rules renders everything | Proposed: spacing follows the months, then folds |
| Style | The rules become a recognizable voice | "A hug asks for nothing": warmth, but not romance |
| Community | A person with a record meets others | No change |

**Today's answer: the chain is a compression.** Many coffees become entries, entries become a month, a month becomes a word, and twelve words become a portrait that another person can read. Each step keeps less and means more. This builds on yesterday's condition that the record stays the person's own: in the proposal, the member chooses each word and monthly stories are private by default.

The weak link is Subscription. It depends on jobs that run over time, and those are the jobs that cannot run (section 1).

**LOT® Robot Persons™:** the name is not on master, and nothing in the window adds it. The nearest match is still COSMO®. Linking the two is a guess until the live sites can be read.

## 6. Recommended order

1. Decide whether the repository stays public.
2. Replace the DigitalOcean token before Sunday, 21:00 UTC. First check whether a successful rebuild would put today's master, with the crash, live.
3. Merge `charming-albattani-q0a9ym`, rebuild, then sign in as a Usership member and click Log, Settings, System.
4. Merge `youthful-ritchie-o926gv`. It conflicts with step 3 in `RecipeWidget.tsx`, `intentionEngine.ts` and `api.ts`. Keep its note owner check. It also repairs the weekly story job, which will then write to members' Logs on Sundays.
5. Decide on the other background jobs and the email list, then fix the file path.
6. Merge the rest one at a time. Every branch merges into today's master without text conflicts. Against step 3:

| Result against step 3 | Branches |
|---|---|
| No text conflicts | Basics, QI·46, LOT-01, CUBIQ, Usership proposal, Badges v34 (`cool-hypatia-o2u7qr`) |
| Conflict in `intentionEngine.ts` only | Calendar, Quantum Intent Engine with Badges v57 |
| Conflict in 2 files | Mail (`determined-turing-f8f3xv`) |
| Conflict in 5 files | Astrology |

7. Pause the routines whose work is waiting, or point them at their newest branch.

These are text-conflict checks, not builds. This run added only this report. Nothing was merged, and no product code changed.
