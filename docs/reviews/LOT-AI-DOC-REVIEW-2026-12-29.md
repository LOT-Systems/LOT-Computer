# LOT® AI: Daily Documentation Review · 2026-12-29

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-28 04:08 to 2026-12-29 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-93i7k9`.

## 1. Bottom line

1. **There is a better branch to merge first: `claude/charming-albattani-70i3ws`.** It replaces yesterday's `odjwif` and also contains `bbzgom`. It fast-forwards onto master and fixes the System tab crash and the fault that lets one member change another's note.
2. **The recommended pair was built and run today.** `70i3ws` plus `youthful-ritchie-8myslq` builds, and passed every test tried on a local database (section 6).
3. **New for paying members: the Memory Story can stop updating for good once a member has 100 answers.** Confirmed in the code. The recommended pair does not fix it. A small fix exists in the Usership Year branch `elegant-mendel-n94a4h`.
4. **Deploys are still blocked.** The weekly rebuild fails because DigitalOcean rejects the stored token. The next scheduled run is Sunday, January 3, 21:00 UTC.
5. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus reports, specs or commit notes from the routine branches in the window. Long reports were read in part |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Joins the two earlier fix lines. Mirror can use the camera. Admin totals for widget clicks | `charming-albattani-70i3ws` |
| LOT® Mail v1.5 | Connect opens the private thread. Cohort and Connect no longer send full surnames to other members' browsers | `determined-turing-z1lpnf` |
| Log commands | **Restarted from master again.** `/system` lists every command. A story still works when no AI service answers | `youthful-ritchie-tq8ph0` |
| Usership Year | **A new design, restarted from master.** Documents and a prototype only (section 4) | `elegant-mendel-k30rlk` |
| Calendar v11 | Timed entries follow the time zone you are in. Renaming no longer moves an entry. Weekly tracked total | `dreamy-babbage-kdmkdo` |
| Astrology v12 | The daily entry uses the time zone of the member's latest entry when no city is set | `practical-curie-lmexgo` |
| Basics | An allergen hold can now be recorded, prints on the card and blocks dispatch. Before, the item would have shipped | `beautiful-johnson-j8iaki` |
| QI·46 v0.18 | For a person at risk, a reply must point to a real person or crisis service. 0 of 70 voice replies written | `cool-tesla-u2g3i5` |
| Engine v169 | The engine now recognizes a return to the Log. Rules untested on live data | `quantum-engine-widgets-RgFfC` |
| Badges v60 | The Dojo, 31 badges. Code holds 1,476, documents claim 1,680 | `quantum-engine-widgets-RgFfC` |
| Self-assembly | The CARE value is no longer blank, and Monthly Pulse can appear | `fervent-knuth-hzhao3` |
| LOT-01 hardware | The motor would have run 19% above its maximum voltage. Fixed in firmware. First bench test plan | `brave-lamport-z07a69` |
| CUBIQ R36 | In simulation, the cube times its own flight from its motion sensor. Off by default | `tender-turing-ag1lzr` |

**Design System and COSMO® Style:** no stylesheet, Tailwind or style guide file changed in the commits reviewed. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands.

**Correction to yesterday's review:** it said `/story day`, `week`, `month` and `year` existed only on `rtz643`. They are also on `8myslq`, so merging `8myslq` is enough to get them.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, written down | An entry belongs to the hour and place where it was lived |
| Widget | The act is noticed and reflected | Proposed: a widget opens only when the record can fill it |
| Subscription | Time gives the record depth | Proposed: each paid month closes with a letter, even a quiet month |
| Design System | One set of rules renders everything | Proposed: the layout grows denser by season, from sparse to full |
| Style | The rules become a recognizable voice | Proposed: "You came back on 22 days." A fact, no superlatives |
| Community | A person with a record meets others | Connect now opens a private thread, with an initial in place of a surname |

**Today's answer: each arrow is earned by the record, and nothing opens empty.** The new Usership design says it directly: "Time opens the month. The record gives it depth." Coffee gives a widget something true to show. Enough of those days make a month worth paying for. Many months justify a fuller layout and a voice that can state facts about you. Community comes last because by then there is a person to meet, and Mail lets you meet them privately.

The same idea explains why the Memory Story fault matters: it stops the chain at Subscription, for the most active members first.

### LOT® Robot Persons™

Still no product by this name in the repository. The one mention found today is the wiki (v156) noting that the phrase is absent. The nearest match is COSMO®, in `docs/corporate/LOT_ROBOTICS_COSMO.md`. No robot capability changed.

## 5. Flags for current projects

"Checked" means confirmed in this run. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | Memory Story freezes at 100 answers: the saved count and the query limit are both 100, so the old story is always reused | Checked in code on master and on the recommended pair | Copy the `answerCount` change in `api.ts` from `elegant-mendel-n94a4h`, which counts all answers. Read in code, not run |
| High | `quantum-engine-widgets-RgFfC` fails the full build, with 39 server type errors | Reported by two routines | Do not deploy it. Badges v60 and engine v169 are only there |
| Medium | Two Usership Year designs now exist: `n94a4h` (code) and `k30rlk` (documents) | Checked | Choose one before more is built. Keep the Memory Story fix from `n94a4h` either way |
| Medium | Monthly Pulse counts months from signup, not from the start of Usership | Reported | Store the Usership start date |
| Medium | Community emotion always fails: it asks for a database column that does not exist | Query seen on master, failure reported | Fix after the merge |
| Medium | LOT-01 definition phase ends in 2 days and will not close on time | Reported | Order kit 1 (about $95). **Do not use the older parts list:** its main board cannot run the firmware |
| Low | The Calendar and self-assembly branches do not fix note ownership | Calendar checked, self-assembly reported | Merge `70i3ws` first and keep its version |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash, probably live for members | Reproduced on master by two routines. The live site was not opened | Merge `70i3ws`, then deploy |
| Critical | Any signed-in member who has a note's id can change or delete it | Code unchanged on master. Fix tested today | Same merge |
| Critical | Weekly rebuild fails, token rejected | Checked: no new run since December 28 | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | 47 of 48 background jobs fail because of a wrong file path. The pair turns on some and leaves 92 broken imports | Imports counted today, jobs reported | Enable in small groups. One emails members |
| High | Member emails go to the server log. The pair removes journal text from some lines, but at least 17 lines still log emails | Checked | Remove the rest after the merge |
| High | Any Usership member passes the admin access check | Checked, also on `70i3ws` | Decide who may use the admin tools |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis-language check outside the unmerged QI·46 engine | Reported | Decide what LOT® shows a person in crisis |
| High | The COSMO® paper claims its score keeps out people who harm children. The score mostly counts entries and days | Checked December 27 and 28 | Withdraw the claim |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| Medium | The Field Manual states a public offering at $4.00 a share on January 25, 2027, 27 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | Basics price: $399 on master, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-70i3ws` into master. No conflicts.
2. Merge `youthful-ritchie-8myslq` with `git merge -X theirs`. Four files overlap. The differences were read and the crash, note ownership, camera and SITREP fixes all remain.
3. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
4. Sign in as a Usership member and click Log, Settings, System. Type a note and press Ctrl+Enter.
5. Merge the rest one at a time.

**Test of steps 1 and 2 combined** (local Postgres, production build, headless Chromium, synthetic accounts):

| Check | Result |
|---|---|
| Client and server build | Pass |
| Type errors, client / server | 87 / 0. Master has 104 client errors (reported) |
| System tab: paid with 500 signals, new paid, free | Opens for all three, no broken widgets |
| Log commands | 26 of 26 |
| Log API and note ownership | 12 of 12, after adding the sample answers the test needs |
| Two accounts on one browser | 7 of 7 |
| Settings and badges | 4 of 4 |
| Daily SITREP | 5 of 5 |

Not tested: live site, real data, AI replies, phones, background jobs.

**Conflicts for step 5**, each checked separately against that pair:

| Branch | Conflicts |
|---|---|
| QI·46, CUBIQ | Ledger document only |
| Usership design (`k30rlk`) | One session report with the same name |
| LOT-01 | `.gitignore`, `api.ts` |
| Basics | Ledger document, `public-api.ts` |
| Mail v1.5 | One session report, `Logs.tsx`, `usePunctuationContext.ts` |
| Usership Year (`n94a4h`) | 3 files |
| Calendar v11, Astrology v12 | 6 files each |
| Log (`tq8ph0`) | 8 files. Copy over `/system` if wanted instead of merging |

6. Pause the daily routines until step 4 passes, or tell them to continue from their newest branch. Two more restarted from master this time.

This run added only this report. The test merge was local and was not pushed. No product code changed.
