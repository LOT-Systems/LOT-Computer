# LOT® AI: Daily Documentation Review · 2026-12-22

*LOT® AI · Self-care, delivered.™*

Window: all branches pushed 2026-12-21 04:10 UTC to 2026-12-22 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17).

## 1. Bottom line

1. **The System tab crash is still on master, and very likely in production.** The last successful weekly rebuild (2026-09-13) was built from `98971f2`, which already contains the bug.
2. **The weekly production rebuild has failed 14 times in a row, 2026-09-20 to 2026-12-21.** The latest log says DigitalOcean rejected the access token (401). Replace the `DIGITALOCEAN_ACCESS_TOKEN` repository secret.
3. **A signed-in user can edit or delete another user's note if they have its ID.** `PUT /logs/:id` on master has no owner check. The fix is on a branch.
4. **The work is active but not merged.** 15 other routine branches moved in this window. Nothing has reached master since November 17.
5. **The live papers and brand site were not read.** All three sites are blocked by this environment's network settings.

**Correction to yesterday's report** (`docs/ai-review/LOT-AI-DOC-REVIEW-2026-12-21.md`, branch `practical-galileo-7cs7ye`): it said development had stalled with no commits in 34 days. That was wrong. It only looked at master.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, the reports or commit notes of the 15 branches, GitHub Actions history |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. Flags for current projects

Checked directly in this run, unless marked *reported*.

| Severity | Issue | Evidence | Fix |
|---|---|---|---|
| Critical | System tab crashes for users with stored signals: `dayMs is not defined` | `src/client/stores/intentionEngine.ts:3332` on master. Two routines *reported* reproducing it in a browser | One-line commit `9ae89ef6f` applies cleanly to master. The wider fix is `charming-albattani-k2mx4n` |
| Critical | Weekly rebuild failing since 2026-09-20 | Run 50699473785: "Unable to authenticate you, status 401" | New DigitalOcean token. Older logs have expired, so only the latest cause is confirmed |
| High | Notes can be changed by a non-owner | `src/server/routes/api.ts:1590-1620`: looked up by ID only | On `youthful-ritchie-gqlcvn`. Not on `charming-albattani-k2mx4n` |
| High | 37 production dependency vulnerabilities, 1 critical (`cross-spawn`) | *Reported* by the 12-21 health check | `npm audit fix` clears the critical one, per that report |
| High | Stored signals are not separated by account, so a shared device can upload one user's signals to another account | *Reported* by widget health | No fix yet |
| Medium | Usership price disagrees: $50/month in the Field Manual, $99/month in Settings and Subscribe | `About.tsx:2807, 4269`; `Settings.tsx:617`; `SubscribeWidget.tsx:35` | Needs your decision |
| Medium | Basics price disagrees: $399/month in the Field Manual, $100/month in the new Basics code | `About.tsx:3284`; `LOT-SR-20261222-01` | Needs your decision |
| Medium | The Field Manual states a public offering target of $4.00 per share on January 25, 2027, 34 days away | `About.tsx:3276` | Confirm or remove |
| Medium | Year-end target of 100 active annualized users is due in 9 days | FMCG plan, as cited in the 12-21 review. No progress tracking was found in that review | Confirm status |
| Low | Badge total: 1,556 claimed, 1,352 in code | *Reported* by the v56 report | Generate the total from code |

**Changed since the 2026-12-19 review**
- That review blamed the rebuild failure on the `action-doctl@v2` version. The latest log shows a rejected token instead, so changing the version alone should not be expected to fix it.
- It also warned that Basics item costs could reach the public page. In the current Basics branch, costs sit in server-only files (`src/server/basics/`). The overall $40 cost ceiling is still in shared code. The built bundle was not inspected.

## 4. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Combines about 30 unmerged runs. Fixes the crash and four broken widget groups. `app.js` is 27% smaller | `charming-albattani-k2mx4n` |
| Usership | Twelve-month journey: one Memory paragraph sealed each month, with a portrait at month 12 | `elegant-mendel-z0purm` |
| LOT® Email v1 | Write `/email to Name` in Log, delivered in Sync, with a button on Cohort | `determined-turing-obx271` |
| Log commands | `/story` now reads real entries, `/system` comes from one list, and the owner check on notes is added | `youthful-ritchie-gqlcvn` |
| Basics | Sizes at enrollment, no double dispatch. No payment, supplier quotes or shipping yet | `beautiful-johnson-xxuke8` |
| Calendar v5 | Alerts survive a reload and are always logged | `dreamy-babbage-99gcpz` |
| Astrology v6 | Sky data on every log, and a personal hour | `practical-curie-iktk1q` |
| Quantum Intent Engine v164 | "The Muster Arc": patterns P232 to P234, archetype 101 | `quantum-engine-widgets-RgFfC` |
| Badge Codex v56 | "The Observatory": 31 badges | `cool-hypatia-4qwpw1` |
| Self-assembly | Dead transmissions removed, copy corrected | `fervent-knuth-5xav02` |
| QI·46 engine | COSMO® safety gate now holds replies such as "I'm human" and "Only I understand you". 0 of 70 voice replies written | `cool-tesla-mpiu5x` |
| LOT-01 hardware | Charger driver and first 6 circuit-board footprints. CI green | `brave-lamport-v9y37t` |
| CUBIQ R29 | Position-averaging study, off by default | `tender-turing-dcuduj` |
| Diagnostics | Health check, and a button-lag report that traces lag to the same `dayMs` bug | `inspiring-volta-q1r9be`, `brave-rubin-x99agw` |

**Design System and COSMO® Style:** no commits to the style guide, color system or COSMO® robotics documents on any branch since 2026-12-19. The live brand site may differ.

**LOT® AI programming language:** a search of the 60 most recent branches found no definition, only earlier reviews noting its absence.

## 5. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, logged | `/story` reads real entries again |
| Widget | The act is noticed and reflected back | Widget fixes combined on one branch |
| Subscription | Time gives the record depth | Twelve monthly chapters. Basics adds physical goods |
| Design System | One set of rules renders everything | No change |
| Style | The rules become a recognizable voice | The COSMO® gate defines what that voice may not say |
| Community | A person with a record meets others | `/email` sends from a private Log to another member |

**Proposed solution: the chain turns a habit into a person who can be met.** Coffee supplies the signal, the widget and subscription turn it into memory, the design system and style give it a voice, and community gives it someone to speak to.

**LOT® Robot Persons™** would then be the same chain given a body. The nearest thing in the repository is COSMO®, a unit that carries its owner's behavioral signature. Two pieces moved today: the month-12 portrait (memory) and the QI·46 gate (voice, which must never claim to be human). The name itself is not defined in the branches searched, so the link to COSMO® is a guess until the live sites can be read.

## 6. Recommended order

1. Replace the DigitalOcean token.
2. Merge `charming-albattani-k2mx4n` to fix the crash. It is one commit ahead of master. For the smallest change, take `9ae89ef6f` alone.
3. Add the note owner check from `youthful-ritchie-gqlcvn`. That branch conflicts with step 2 in `queries.ts` and `api.ts`.
4. Run the rebuild, then open the System tab as a returning user.
5. Merge the other lines one at a time. Tested one by one against step 2, these merge without text conflicts: Basics, QI·46, LOT-01, Email, Usership, CUBIQ. Several conflict with each other, mostly in the ledger, `.gitignore` or `package.json`. Calendar, Astrology and the Quantum Intent Engine conflict with step 2 in `intentionEngine.ts`.
6. Have routines start from merged work. The remote holds about 2,300 `claude/*` branches, and several routines report rebuilding the same features.

This run added only this report. Nothing was merged, and no product code changed.
