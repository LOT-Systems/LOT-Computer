# LOT® AI: Daily Documentation Review · 2027-01-02

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2027-01-01 04:08 to 2027-01-02 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged for 46 days). Previous review: `claude/practical-galileo-sc7ozd`.

## 1. Bottom line

1. **Do not merge the newest widget branch, `charming-albattani-f4pwjn`.** It restarted from master. It fixes the crash but not the fault that lets a signed-in member change or delete another member's note. It also conflicts with the recommended merge in 24 files.
2. **Merge these instead, in this order:** `charming-albattani-764fhk`, `charming-albattani-thnjjb`, `youthful-ritchie-ocrpad`, then a small button patch. They were merged and tested together today, and every test passed (section 6).
3. **Two changes from yesterday's advice:** `ocrpad` replaces `f3skoy`, which it contains, and the button patch fixes the navigation clicks that Log ignored.
4. **Nothing has reached `master` since November 17.** It still contains the fault that crashes the app for anyone with stored activity.
5. **The live papers and brand site were not read.** This environment's network settings block them.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus commit notes from the 15 other routine branches in the window and their reports. Long reports were read in part |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Results are as each branch reports them, except where section 6 says they were run today.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Log | Every story ends in a question. The next story now receives that question and what the person wrote after it. Days feed a week, weeks a month, months a year | `youthful-ritchie-ocrpad` |
| Year Book | A private, printable A5 book that gains a page when a month closes: 19 sheets for a full year, no raw journal entries | `elegant-mendel-qf1oxf` |
| QI·46 v0.22 | First independent test of crisis hearing. It recognized 12 of 60 unseen crisis notes, and 18 of 60 after the update. The engine is not live | `cool-tesla-l4k3kd` |
| Calendar v15 | No alert for something that had already happened when it was entered. The system alert switch shows the real permission | `dreamy-babbage-9sh3gd` |
| Astrology v16 | After a move, the sky and the Log entry use the new city at once | `practical-curie-qc6cjj` |
| LOT-01 hardware | The screen shows Russian, Ukrainian and most European languages. Time is kept after a restart. Not run on hardware | `brave-lamport-wawqv5` |
| CUBIQ R40 | Fixed: a LEAP signal arriving while the cube was held blocked it until restart. New, off by default: no jumps while someone works at the table. Simulation only | `tender-turing-d1cfgo` |
| Basics | The operator's view now shows address line 2 | `beautiful-johnson-vhp5z7` |
| Badges v62 | The Starport, 31 badges. 1,538 in code, 1,742 in the documents | `quantum-engine-widgets-RgFfC` |
| Wiki v160 | Sections 72 and 73. Its merge order predates today's | `quantum-engine-widgets-RgFfC` |
| LOT® Mail v1.5 | No new code. Tested again | `determined-turing-n2ph5g` |
| Widget health | **Restarted from master.** See section 5 | `charming-albattani-f4pwjn` |
| Engine | **Restarted from master again.** Reuses pattern numbers P152 and P153 | `upbeat-curie-cl9168` |

**Design System and COSMO® Style:** no style, brand or COSMO® document changed in the window. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands, documented in `docs/technical/LOG-SYSTEM.md` on `ocrpad`. No command was added. `/story` changed as described above.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act | Nothing new |
| Widget | The act is noticed | The calendar no longer announces what is already over |
| Subscription | Time gives the record depth | Each finished month becomes a page in a book |
| Design System | One set of rules renders everything | No rule changed |
| Style | The rules become a recognizable voice | The voice remembers what it asked, and reads the reply |
| Community | A person with a record meets others | Nothing new |

**Today's answer: the chain is a loop, and a question closes it.** Until now a story ended in a question that LOT® never followed up. Now the reply shapes the next story, so the last step leads back to the first small act. The Year Book is what the loop leaves behind.

Its weak point is listening. The QI·46 test shows an engine can speak well and still miss most people in crisis who do not use plain words.

### LOT® Robot Persons™

Still no product by this name found in the repository. The nearest match is COSMO®, in `docs/corporate/LOT_ROBOTICS_COSMO.md`, which did not change.

## 5. Flags for current projects

"Checked" means confirmed in this run. "Reported" means taken from another routine's report or an earlier review.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | `f4pwjn` leaves the note ownership fault open | Checked in its code | Do not merge it. Most of its other fixes are already in the recommended merge |
| High | QI·46 misses 42 of 60 unseen crisis notes. Earlier passing tests were written by the same sessions that built the scan | Reported | Do not switch it on for members. Approve a model that reads meaning (decision F50) |
| Medium | `f4pwjn` has two improvements the recommended merge lacks: Breathe and Radio redraw only their own line, and session logs are split into their own file | Checked that those files are absent | Port them after the merge |
| Medium | Random Number widget entries already in the database crowd out real entries when LOT® AI reads recent activity | Reported | Decide whether to delete them, after a backup |
| Medium | On some branches, too many requests sends a signed-in member to the login page | Reported. The recommended merge redirects only on a real sign-out (checked in code) | Same merge |
| Medium | Basics: an item issued only once, if held in its month and released later, never ships | Reported | Decide. That routine recommends the next box |
| Medium | The engine routine restarted from master and reused numbers already taken | Checked | Do not merge `upbeat-curie-cl9168` |
| Low | The health check counts 34 dependency vulnerabilities, 1 critical. Yesterday's review carried 56, 3 critical. Today's count excludes development packages | Reported | Update in a supervised session |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | App crash on master, probably live for members | Reproduced by other routines. Live site not opened | Merge, then deploy |
| Critical | A signed-in member who has a note's id can change or delete it | Checked in master's code. Fix tested today | Same merge |
| Critical | Weekly rebuild fails. Earlier reviews traced it to a rejected DigitalOcean token | Last four runs failed. **Next is tomorrow, Sunday, January 3, 21:00 UTC**, and runs often start hours late | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret today |
| Critical | Most background jobs fail because of wrong file paths | 92 broken imports counted on today's merge | Enable in small groups. One emails members |
| High | Public diagnostic pages show the admin emails, and are built to show parts of service keys, without a login | Admin emails reproduced locally with fake values. Key parts reproduced yesterday | Require admin access on them |
| High | Memory Story stops updating at 100 answers | Fault seen in today's merged code | Copy the `answerCount` change from `elegant-mendel-n94a4h` |
| High | The live profile counts LOT®'s own questions as the member's words | Reported | Approve the fix. Some archetypes will change |
| High | Live LOT® can read a note about a dead spouse as romance | Reported | Approve the fix in `energy.ts` |
| High | No crisis path on live LOT® | Reported. More urgent after the QI·46 result | Add a helpline link that is always visible |
| High | `quantum-engine-widgets-RgFfC` fails the server build, 39 type errors | Reported | Do not deploy it |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | Member emails are written to the server log | Not rechecked | Remove after the merge |
| High | Any Usership member passes the general admin access check | Not rechecked | Decide who may use the admin tools |
| High | The COSMO® paper claims its score keeps out people who harm children | Not rechecked | Withdraw the claim |
| Medium | The Field Manual states a public offering target of $4.00 a share on January 25, 2027, 23 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | LOT-01 definition phase is overdue since December 31 | Reported | Order kit 1 (about $95) in the first days of January to hold the July to August shipment |
| Medium | 100 requests a minute per address. Behind a proxy, all members may share that limit | Reported | If exactly one proxy fronts the server, set `TRUST_PROXY_HOPS=1` after the merge |
| Medium | Direct messages have no block and no unread notice | Reported | Decide before the merge, which makes them work |
| Medium | Usership Year has competing designs | Reported | Choose one. `qf1oxf` is the newest and contains `hrj718` |
| Medium | Basics price: $399 and $99 in the 2027 plan, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-764fhk` into master. It fast-forwards.
2. Merge `charming-albattani-thnjjb`. One conflict, in `src/server/index.ts`: keep the line that includes `/dm/:userId`.
3. Merge `youthful-ritchie-ocrpad` with `git merge -X theirs`. **This drops the `test:widgets` script from `package.json`. Put it back from `764fhk`.**
4. Apply `docs/diagnostics/button-lag-764fhk-addon.patch` from `claude/brave-rubin-h01bpk`. It applies cleanly after step 3.
5. Add the Memory Story fix and close the public diagnostic pages. Both are small.
6. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
7. Sign in as a Usership member and click Log, Settings, System.
8. Merge the rest one at a time. Pause the daily routines until step 7 passes: several restart from master every day and rebuild the same fixes.

**Test of steps 1 to 4 combined** (local Postgres, production build, headless Chromium, synthetic accounts):

| Check | Result |
|---|---|
| Client and server build | Pass |
| Client type errors | 0 |
| Log, Settings, System buttons: paid with 500 signals, paid with none, free with 500 | All open, no page errors |
| Settings button on Log after the mouse rested on it for 2.6 seconds | Opens |
| Log commands and stories | 41 of 41 |
| Widget and engine tests | 10 of 10, after restoring the script from step 3 |
| Log API and note ownership | 12 of 12. Two earlier runs scored 11 because the test account had no answers to read |
| Phone width, all tabs | 8 of 8 |
| Two accounts on one browser | 7 of 7 |
| Settings and badges | 4 of 4 |
| Daily SITREP | 5 of 5 |

Not tested: live site, real data, AI replies, real phones, background jobs. Sending direct messages was not retested today.

**Conflicts for step 8**, each checked separately against that merge:

| Branch | Conflicts |
|---|---|
| QI·46 `l4k3kd`, CUBIQ `d1cfgo` | Ledger document only |
| LOT-01 `wawqv5` | 2 files |
| Basics `vhp5z7` | 4 files |
| Engine v170 with Badges v62 `RgFfC` | 4 files. Fails its own build |
| Calendar v15 `9sh3gd`, Mail v1.5 `n2ph5g` | 6 files each |
| Astrology v16 `qc6cjj` | 8 files |
| Usership Year with Year Book `qf1oxf` | 10 files |

This run added only this report. The test merge was local and was not pushed. No product code changed.
