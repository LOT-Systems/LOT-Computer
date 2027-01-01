# LOT® AI: Daily Documentation Review · 2027-01-01

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-31 04:08 to 2027-01-01 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged for 45 days). Previous review: `claude/practical-galileo-su5zcq`.

## 1. Bottom line

1. **The merge advice has changed.** Merge three branches, in this order: `charming-albattani-764fhk`, `charming-albattani-thnjjb`, `youthful-ritchie-f3skoy`. They were merged and tested together today, and every test passed (section 6).
2. **Today's widget branch says it replaces the earlier ones. It does not replace all of them.** `764fhk` never mentions the December 30 branch `thnjjb`. Merging it alone loses that branch's faster first load and working direct messages.
3. **Nothing has reached `master` since November 17.** It still contains the fault that crashes the app for anyone with stored activity.
4. **Three faults remain after the merge:** the Memory Story freeze, the public diagnostic pages, and most background jobs. A fourth, smaller one was confirmed today: navigation buttons on Log that ignore clicks.
5. **The live papers and brand site were not read.** This environment's network settings block them.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus commit notes from the 16 other routine branches in the window and their reports. Long reports were read in part |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Results are as each branch reports them, except where section 6 says they were run today.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Every tab fits a phone without sideways scrolling. One failing widget no longer hides its neighbours. Portrait and System agree on the week number | `charming-albattani-764fhk` |
| Log | Levels count the whole record, not the newest 500 entries. A seven-day streak takes 7 days, not 22. Earned achievements no longer disappear | `youthful-ritchie-f3skoy` |
| Usership Year | Three month stories fold into a season, four seasons into one year. The twelfth month now has a closing moment | `elegant-mendel-hrj718` |
| QI·46 v0.21 | Reads needs only from what the person wrote, not from LOT®'s own questions | `cool-tesla-w11ndz` |
| Calendar v14 | Monthly and yearly entries. Long lists say how many more there are | `dreamy-babbage-5v7sts` |
| Astrology v15 | The Signal Bus shows the day's reading in words and no longer crashes at the third signal | `practical-curie-844ia1` |
| LOT-01 hardware | Firmware can set up the computer by camera from a pairing code. Simulated only, no real camera yet | `brave-lamport-myw2ve` |
| CUBIQ R39 | On a restless table the cube waits up to 60 seconds with its spring relaxed. Simulation only, off by default | `tender-turing-6e3e27` |
| Basics | The roster form survives a month change, and a refused date names a valid one | `beautiful-johnson-lyo6sn` |
| LOT® Mail v1.5 | No new code. Tested again | `determined-turing-1kpb05` |
| Badges | **Restarted from master.** Adds 62 badges under the number v34, which the main badge line already uses for another set | `cool-hypatia-2qr2dk` |
| Engine | **Restarted from master again.** Reuses pattern numbers P152 and P153 | `upbeat-curie-avh46n` |
| Wiki v159 | Sections 70 and 71. Its merge order is yesterday's and is now out of date | `quantum-engine-widgets-RgFfC` |

**Design System and COSMO® Style:** no style or brand document changed. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands, documented in `docs/technical/LOG-SYSTEM.md` on `f3skoy`. No command was added today. `/story` now counts the entry being written.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act | Every act counts. The record no longer stops at 500 |
| Widget | The act is noticed | One broken widget no longer hides the others |
| Subscription | Time gives the record depth | Months fold into seasons, seasons into a year |
| Design System | One set of rules renders everything | No rule changed. Every tab now fits a phone |
| Style | The rules become a recognizable voice | The voice listens to the answer, not to its own question |
| Community | A person with a record meets others | Month 7, "Kin", still opens the community widgets. Nothing new |

**Today's answer: each step compresses the one before it and adds nothing of its own.** The Usership demo shows this in numbers: 1,162 entries become 777 words, then 215, then 59. Each layer reads only the layer below it.

That works only if the first layer is true, which is the other half of today's news. Two branches found LOT® distorting the record: the Log forgot older entries, and the engine took its own questions for the person's words. Coffee comes first because every later step is made from it.

### LOT® Robot Persons™

Still no product by this name in the repository. The nearest match is COSMO®, in `docs/corporate/LOT_ROBOTICS_COSMO.md`. No robot capability changed.

## 5. Flags for current projects

"Checked" means confirmed in this run. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | `764fhk` claims to replace the earlier widget branches but omits `thnjjb` | Checked | Merge both. They conflict on one line |
| High | The live profile behind Memory questions counts LOT®'s own questions as the member's words, so its questions shape the next ones | Checked in master's code | Approve removing question text in `memory.ts` and `trait-extraction.ts`. Some members' archetypes will change |
| Medium | The risk reading has the same fault. Answering "No" to questions like "Do you feel alone?" can raise it | Same code checked. The effect is reported | Your decision. A fix would lower some risk levels |
| Medium | On Log, a navigation button ignores a click after the mouse has rested on it for over 2 seconds. Desktop only | Reproduced on today's merge. Clicks at 0.3 and 1 second worked | Skip the fade while the pointer is on the navigation |
| Medium | 100 requests a minute per address is close to one first visit to System (81 requests). Behind a proxy, all members may share that limit | Reported | If exactly one proxy fronts the server, set `TRUST_PROXY_HOPS=1` after the merge |
| Medium | The engine and badge routines restarted from master and reused numbers already taken | Checked | Do not merge `upbeat-curie-avh46n` or `cool-hypatia-2qr2dk` |
| Low | The engine report says its work was also pushed to `quantum-engine-widgets-RgFfC`. It is not there | Checked | None |
| Low | The health check reports a failing server build with TypeScript 6. The locked version is 5.9.3, and that builds | Checked on today's merge | Install with `npm ci --legacy-peer-deps` |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | App crash on master, probably live for members | Fault seen in the code. Live site not opened | Merge, then deploy |
| Critical | A signed-in member who has a note's id can change or delete it | Fix tested today | Same merge |
| Critical | Weekly rebuild fails. Earlier reviews traced it to a rejected DigitalOcean token | Last run, December 28, failed. Next is Sunday, January 3, 21:00 UTC | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | Most background jobs fail because of wrong file paths | 92 broken imports counted on today's merge | Enable in small groups. One emails members |
| High | Public diagnostic pages reveal parts of service keys and the admin emails without a login | Reproduced locally with fake values | Require admin access on them |
| High | Memory Story stops updating at 100 answers | Fault seen in today's merged code | Copy the `answerCount` change from `elegant-mendel-n94a4h` |
| High | Live LOT® can read a note about a dead spouse as romance | Reported | Approve the fix in `energy.ts` |
| High | No crisis path on live LOT® | Reported | Decide what LOT® shows a person in crisis |
| High | `quantum-engine-widgets-RgFfC` fails the server build, 39 type errors | Reported by two routines | Do not deploy it |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | Member emails are written to the server log | Not rechecked | Remove after the merge |
| High | Any Usership member passes the general admin access check | Not rechecked | Decide who may use the admin tools |
| High | The COSMO® paper claims its score keeps out people who harm children | Not rechecked | Withdraw the claim |
| Medium | The Field Manual states a public offering target of $4.00 a share on January 25, 2027, 24 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | Direct messages have no block and no unread notice | Reported | Decide before the merge, which makes them work |
| Medium | Usership Year has competing designs, and a new $99 member would see **less** than today | Reported. `hrj718` continues `02tc9x` | Choose one. `hrj718` is the newest, but conflicts with today's merge in 10 files |
| Medium | LOT-01 definition phase ended December 31 without its exit | Reported | Order kit 1 (about $95). Each week of delay moves the July to August shipment by about a week |
| Medium | Basics price: $399 and $99 in the 2027 plan, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-764fhk` into master. It fast-forwards.
2. Merge `charming-albattani-thnjjb`. One conflict, in `src/server/index.ts`: keep the line that includes `/dm/:userId`.
3. Merge `youthful-ritchie-f3skoy` with `git merge -X theirs`. Six files overlap. **This drops the `test:widgets` script from `package.json`. Put it back from `764fhk`.**
4. Add the Memory Story fix and close the public diagnostic pages. Both are small.
5. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
6. Sign in as a Usership member and click Log, Settings, System.
7. Merge the rest one at a time. Pause the daily routines until step 6 passes.

The button-lag routine still offers an 8-file patch instead. It is quicker to review but leaves the note ownership hole open. Choose one route.

**Test of steps 1 to 3 combined** (local Postgres, production build, headless Chromium, synthetic accounts):

| Check | Result |
|---|---|
| Client and server build | Pass |
| Client type errors | 0 |
| Log, Settings, System buttons: paid with 500 signals, paid, free | All open, no page errors |
| `/arcade` | Shows the level. Not saved as a note |
| Log commands and stories | 35 of 35 |
| Widget and engine tests | 10 of 10, after restoring the script from step 3 |
| Log API and note ownership | 12 of 12 |
| Direct messages and compressed files | 11 of 11 |
| Phone width, all tabs | 8 of 8 |
| Two accounts on one browser | 7 of 7 |
| Settings and badges | 4 of 4 |
| Daily SITREP | 5 of 5 |

Not tested: live site, real data, AI replies, real phones, background jobs.

**Conflicts for step 7**, each checked separately against that merge:

| Branch | Conflicts |
|---|---|
| QI·46, CUBIQ | Ledger document only |
| LOT-01 | 2 files |
| Basics | 4 files |
| Engine v170 with Badges v61 | 4 files. Reported to fail its own build |
| Calendar v14, Mail v1.5 | 6 files each |
| Astrology v15 | 8 files |
| Usership Year (`hrj718`) | 10 files |

This run added only this report. The test merge was local and was not pushed. No product code changed.
