# LOT® AI: Daily Documentation Review · 2026-12-28

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-27 04:08 to 2026-12-28 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-nluwy5`.

## 1. Bottom line

1. **The System tab crash is probably live for members.** Until now nobody had checked whether production runs the faulty code. The last four successful rebuilds (August 23 to September 13) all deployed commit `98971f2`, and that commit contains the crash line. Only documents have changed on master since.
2. **Nothing has deployed through the weekly rebuild since September 13.** Last night's run was the 15th failure in a row. Its log says DigitalOcean rejected the token: `Unable to authenticate you`, status 401. Until the token is replaced, a merge may not reach members.
3. **The merge advice has not changed:** `claude/charming-albattani-odjwif`, then `claude/youthful-ritchie-8myslq`. Two newer branches from the same routines, `bbzgom` and `rtz643`, restarted from master and are not upgrades. `bbzgom` lacks the fix that stops one member changing another's note.
4. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus reports or commit notes from the 15 routine branches in the window |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings. The self-assembly routine also built nothing yesterday for this reason: it could not read the Log.

## 3. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | **Restarted from master.** New: one Log entry a day summarizing widget use (`SITREP`). A failed profile request no longer causes a login reload loop | `charming-albattani-bbzgom` |
| Log commands | **Restarted from master.** New: `/story day`, `week`, `month` or `year`, and one follow-up question after a sudden change | `youthful-ritchie-rtz643` |
| Usership Year | **Restarted from master.** Twelve named months in four acts, each closing as a one-paragraph chapter counted from facts. Hiding widgets by month is only a proposal | `elegant-mendel-n94a4h` |
| Basics | A member who paid and then cancelled still gets the last box. The address is deleted after it ships | `beautiful-johnson-ru13g5` |
| Calendar v10 | Alerts fire when due, not up to 15 seconds late. A forgotten clock can be stopped at the real time | `dreamy-babbage-rkfva0` |
| Astrology v11 | Uses the browser's time zone when no city is set | `practical-curie-i90eu5` |
| QI·46 v0.17 | Filler words ("I want to, like, die") no longer hide a crisis line or pass a harmful one. 0 of 70 voice replies written | `cool-tesla-7dgeck` |
| LOT-01 hardware | Five more faults fixed on paper, in the screen, clock and camera circuits. Nothing built | `brave-lamport-ita6m0` |
| CUBIQ R35 | In simulation, the cube corrects its own spring only after a clean jump. Switched off by default | `tender-turing-c7d6fz` |
| LOT® Mail v1.4 | Tested again, no code change | `determined-turing-g0bgj7` |
| Diagnostics | An 8-file patch for master stops the crash and brings the tabs back | `brave-rubin-nrn2e0` |
| Wiki v155 | Synced to engine v168 | `quantum-engine-widgets-RgFfC` |

**Design System and COSMO® Style:** no stylesheet, Tailwind or style guide file changed in the updated branches compared. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands. The new `/story month` form is the first there to take a time period, but it exists only on `rtz643`.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, written down | A saved entry carries the member's own local hour |
| Widget | The act is noticed and reflected | A day of widget use becomes one quiet line, not one per click |
| Subscription | Time gives the record depth | A month closes as one paragraph; twelve make a year |
| Design System | One set of rules renders everything | Proposed: new members start with a few widgets and the rest open by month |
| Style | The rules become a recognizable voice | A quiet month reads "Nothing was asked of you and nothing was lost" |
| Community | A person with a record meets others | Mail re-tested; still waiting for a merge |

**Today's answer: each arrow is a compression.** A cup of coffee becomes a line, a day of lines becomes one entry, a month becomes a paragraph, a year becomes a story. Design System and Style do the same for form: many screens become one set of rules, and the rules become one voice. Community is where the result is finally short enough to share with another person. A good step therefore leaves less to read while keeping what is true.

### LOT® Robot Persons™

The name does not appear as a product in the documents or code searched. The nearest match is COSMO®, described in `docs/corporate/LOT_ROBOTICS_COSMO.md`. No robot capability changed today. The related QI·46 safety check became harder to fool, but it is not on master and is off by default.

## 5. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| Critical | System tab crash is probably live (section 1) | Deployed commit and crash line checked. The live site was not opened | Merge `odjwif`, then deploy |
| Critical | Weekly rebuild: 15 failures in a row, token rejected | Checked in last night's log | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| High | `bbzgom` still lets a signed-in member change another's note | Checked | Do not merge it in place of `odjwif` |
| Medium | Merging is not enough for direct messages: `app.yaml` does not run migrations | Checked | Run `yarn migrations:up` at deploy |
| Medium | Badge v33 on master is documents only. The report lists code changes and a PDF, but the code stops at v32 | Checked | Treat "843 badges" as planned, not shipped |
| Medium | `upbeat-curie-3xdx9b` adds another P152 to the Quantum Intent Engine. The main engine line already uses that number | Checked in today's and Friday's reports | Do not merge as numbered |
| Medium | Two routines report that `quantum-engine-widgets-RgFfC` no longer exists. It does, and was updated yesterday | Checked | Tell those routines to fetch it by name |
| Medium | LOT-01's screen may be going out of production. Mouser lists it as obsolete, DigiKey as active | Reported, from search copies | Ask Sharp or DigiKey in writing |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | 47 of 48 background jobs fail because of a wrong file path | Reported | Enable in small groups. One of them emails members |
| High | Member emails and journal text go to the server log on master | Checked December 26, master unchanged | Merge `8myslq`. Consider clearing old logs |
| High | Any Usership member passes the admin check | Checked December 26, master unchanged | Decide who may use the admin tools |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis-language check outside the unmerged QI·46 engine | Reported | Decide what LOT® shows a person in crisis |
| High | The COSMO® paper claims its score keeps out people who harm children. The score mostly counts entries and days | Paper checked, code checked yesterday | Withdraw the claim |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| High | `quantum-engine-widgets-RgFfC` has 39 server type errors and dead tab buttons | Reported | Do not merge yet |
| Medium | The Field Manual states a public offering at $4.00 a share on January 25, 2027, 28 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | LOT-01 definition phase ends December 31, 3 days away | Reported | Order the dev kit (about $120) |
| Medium | Basics price: $399 on master, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-odjwif` into master. No conflicts.
2. Merge `youthful-ritchie-8myslq` with `git merge -X theirs`. Yesterday's review built this pair and passed its 26 Log tests; neither branch has changed since. The weekly story and cohort jobs will then write to members' Logs.
3. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
4. Sign in as a Usership member and click Log, Settings, System. Type a note and press Ctrl+Enter. Send a direct message.
5. Merge the rest one at a time. Conflicts were checked separately today against steps 1 and 2 combined:

| Branch | Conflicts |
|---|---|
| QI·46, CUBIQ | Ledger document only |
| LOT-01 | `.gitignore` |
| Mail | `Logs.tsx`, `usePunctuationContext.ts` |
| Basics | Ledger document, `public-api.ts` |
| Usership Year (`n94a4h`) | 3 files |
| Calendar v10 | 6 files |
| Astrology v11 | 6 files |
| `rtz643` | 7 files. Copy over `/story` periods instead of merging |
| `bbzgom` | 20 files. Copy over the login loop fix and `SITREP` instead of merging |

6. Optional speed gain: the `useLogContext.ts` part of the diagnostics patch applies cleanly on top of steps 1 and 2. That routine measured System opening in about 0.2 seconds with its patch, against 0.45 on `odjwif`.
7. Pause the daily routines until step 4 passes, or tell them to continue from their newest branch. Three more restarted from master this time.

If steps 1 and 2 need more review time, the 8-file patch on `brave-rubin-nrn2e0` applies cleanly to master and fixes the crash alone. It does not fix the note ownership fault, and `odjwif` will then conflict with it.

This run added only this report. Nothing was merged, and no product code changed.
