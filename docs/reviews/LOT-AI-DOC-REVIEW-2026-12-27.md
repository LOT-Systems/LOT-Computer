# LOT® AI: Daily Documentation Review · 2026-12-27

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-26 04:08 to 2026-12-27 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-u60hza`.

## 1. Bottom line

1. **Merge `claude/charming-albattani-odjwif`, then `claude/youthful-ritchie-8myslq`.** The first is new today and contains yesterday's `751g3k`. This run test-merged the two: server build, client build and 26 of 26 Log tests passed, and none of today's new fixes was lost. The app was not opened in a browser.
2. **The weekly rebuild runs tonight, Sunday, December 27, at 21:00 UTC** and will probably fail again. If it does succeed before step 1 is done, it deploys master with its System tab crash.
3. **The COSMO® robot gate does not measure what the documents say.** The papers call the Benchmark a "character score" that protects children. The code mostly counts entries and days. Correct this before the public offering date in the documents, January 25, 2027 (section 5).
4. **Correction to earlier reviews:** the repository does describe a robot product, in `docs/corporate/LOT_ROBOTICS_COSMO.md`. Yesterday's review said only that COSMO® was a guess.
5. **The live papers and brand site were still not read in full.** Search engine extracts gave a little (section 2).

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Blocked by network settings. Search extract only: a "LOT Quantum Cube" page |
| lot-systems.com/about | Blocked. Its source, `About.tsx`, was searched and read in part |
| brand.lot-systems.com | Blocked. Search extract only: its news list |
| Repository | Master, plus reports or commits from 14 branches in the window |

From the search extracts, which are second-hand and may be out of date:

- The brand page news list includes LOT + COSMO as "the original quantum-intent personal operating system", LOT® Quantum Self-Assembly® (May 2026), a Niccolò Machiavelli demo page (April 2026), and LOT Sound, LOT Radio and public Personal OS access (December 2025).
- The Institute page describes the Quantum Cube with claims about levitation and "cosmic power harvesting". The repository's CUBIQ report R34 says nothing has been printed, bought or measured, and lists levitation as a v.3 goal. The page should say the same.

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Log cleanup deletes empty notes only. Clicks are no longer saved as moods. A missing direct messages table is created. A paid System tab load makes 33 requests, down from 39 | `charming-albattani-odjwif` |
| Quantum Intent Engine v168 | Pattern 240, archetype 105, job 102: notices two days of widget use with nothing written in the Log | `quantum-engine-widgets-RgFfC` |
| LOT-01 hardware | Charger would have pushed about 4 times the safe current into the battery, and its temperature check did not work. Both fixed on paper; nothing was built | `brave-lamport-vubkro` |
| QI·46 v0.16 | Safety rules could be passed with "It's" for "It is", bold text or a pause. Fixed for all rules. 0 of 70 voice replies written | `cool-tesla-vpphcb` |
| Astrology v10 | Uses the time zone saved in the profile everywhere | `practical-curie-k7wdty` |
| Calendar v9 | Early alert can be 0, 5, 15 or 60 minutes. Continues v8 and includes the crash fixes from the smaller rebuild | `dreamy-babbage-rxth8k` |
| Usership Year | Demo account walks from day 1 to month 12. Later chapters quote month 1's first line | `elegant-mendel-8q802q` |
| Basics | Printed cards. A box with no sizes on record cannot be sent | `beautiful-johnson-zn9i42` |
| CUBIQ R34 | In simulation, the cube times its own flight and corrects a strong spring | `tender-turing-l78mh9` |
| Log commands | **Restarted from master**, so it is not an upgrade of `8myslq` | `youthful-ritchie-n7rli9` |
| Wiki v88 | Compressed edition, but written from master. It gives 151 patterns; the engine branch is at 240 and has its own wiki, v154 | `amazing-turing-beya0z` |
| Diagnostics | A small patch cut System opening time from about 517 to 277 ms on a slowed processor | `brave-rubin-6v08pj` |

**Design System and COSMO® Style:** one change. Basics adds its own font, Liberation Mono Bold, with 2px rules and square corners, on Basics screens and printed cards only. The style guide on master specifies an Arial-based system font at regular weight. Record Basics as an exception in the guide, or bring it back in line.

**LOT® AI programming language:** no definition in the repository, and none found by search. The nearest thing is the Log's typed commands (`/system`, `/story`, `/qi`).

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, written down | Cleanup no longer deletes real notes |
| Widget | The act is noticed and reflected | Looking at or clicking a widget no longer counts as a feeling |
| Subscription | Time gives the record depth | Month 12 can quote month 1 |
| Design System | One set of rules renders everything | One profile time zone sets the sky and the hour |
| Style | The rules become a recognizable voice | The voice's limits hold however a line is worded |
| Community | A person with a record meets others | Direct messages get their missing table |

**Today's answer: the chain ends in a robot, and it is only as true as its first step.** The robotics paper adds the missing end of the sequence: after months of daily entries, a person's patterns are carried by a COSMO® unit. Coffee is the first entry in what that robot would become. If a click is saved as a mood, the error travels the whole way. Today's fixes to notes and moods are therefore the most important work in the window.

### LOT® Robot Persons™

The name itself appears nowhere in the documents or code searched. The matching product is COSMO®, "a robot that carries the behavioral fingerprint of its owner". No capability changed today.

| Capability | Documented | In the code on master |
|---|---|---|
| Behavior record | 90 or more days of patterns | Yes: Log, patterns, archetypes |
| Eligibility gate | Purple tier, 60 or more out of 100 | A Benchmark widget shows the tier. No eligibility step found |
| Soul Sync Protocol™ | Compresses the record into a portable profile, synced daily | Not found |
| Instant disconnection | Unit deactivates without a verified profile | Not found |
| Robot hardware | 2028 to 2029, $2,500 to $5,000 | None. LOT-01 is a separate small computer |

## 5. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub, or by a build. "Reported" means taken from another routine's report.

### New today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | The Benchmark gate can be passed by volume. Two entries a day for 120 days, whatever they say, scores 80: the Black tier, "priority eligible". The public paper says the gate keeps out people who harm children and that "the data doesn't lie" | Checked, `BenchmarkWidget.tsx:25-96` | Withdraw the child safety claim. Describe the score as engagement |
| Medium | The robotics paper lists LOT®, COSMO® and four other marks as "Pending", while the documents use ®. In the US, ® is for registered marks only | Paper checked. Registration status not checked | Confirm with a trademark lawyer |
| Medium | Direct messages may fail in production, because no migration creates their table | Reported | Merge `odjwif`, then send a test message |
| Medium | The Field Manual's milestone of 100 Basics users by December 2026 has 4 days left. The Basics branch says nothing has shipped | Manual checked, rest reported | Change the date |
| Medium | Community emotion always returns an error, because it asks for a column that does not exist | Reported | Fix after the merges |
| Medium | Camera supply on LOT-01 is 3.3 V, but the part is rated for 3.0 V | Reported | Fix before routing the board |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash and dead tab buttons on master | Reproduced again by other routines | Merge `odjwif` |
| Critical | Weekly rebuild fails every week | Failures checked. Token cause reported earlier | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret after the merges |
| Critical | Most background jobs cannot run, because of a wrong file path | Reported | Choose which jobs should run. One of them emails members |
| High | A signed-in user can change another person's note if they have its id | Reproduced by other routines | Fixed on both recommended branches |
| High | Member emails and journal text go to the server log on master | Checked yesterday, master unchanged | Merge `8myslq`. Consider clearing old logs |
| High | Any Usership member passes the admin check. Public diagnostic routes reveal server setup | Checked yesterday, not rechecked on `odjwif` | Decide who may use the admin tools |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis-language check outside the unmerged QI·46 engine | Rechecked by QI·46 | Decide what LOT® shows a person in crisis |
| High | `quantum-engine-widgets-RgFfC` does not build: 39 server type errors | Reported by three routines | Do not merge yet |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| Medium | The Field Manual states a public offering at $4.00 a share on January 25, 2027, 29 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | LOT-01 definition phase ends December 31 | Reported | Order the dev kit (about $120) |
| Medium | Basics price: $399 on master, $100 on the Basics branch | $399 checked, $100 reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-odjwif`.
2. Merge `youthful-ritchie-8myslq`. It conflicts in `RecipeWidget.tsx`, `intentionEngine.ts`, `api.ts` and `scheduled-jobs.ts`. Take the `8myslq` side: `git merge -X theirs`. As noted yesterday, the weekly story and cohort jobs will then write to members' Logs. Do not also merge `n7rli9`.
3. Sign in as a Usership member and click Log, Settings, System. Type a note and press Ctrl+Enter. Send a direct message.
4. Replace the DigitalOcean token.
5. Merge the rest one at a time. Conflicts below were checked separately against steps 1 and 2 combined:

| Branch | Conflicts |
|---|---|
| Wiki v88 | None. Correct its engine counts first |
| QI·46, CUBIQ | Ledger document only |
| LOT-01 | `.gitignore` |
| Basics | Ledger document, `public-api.ts` |
| Mail (`determined-turing-6jcurv`) | `Logs.tsx`, `usePunctuationContext.ts` |
| Astrology v10 | 5 files |
| Calendar v9 | 6 files |
| Usership Year | 9 files |

6. Pause the daily routines until step 1 is done. Several start from master each time and rebuild work that already exists; four other routines gave similar advice in this window's reports.

This run added only this report. Nothing was merged, and no product code changed.
