# Orexis (Company Fooding)

WeCook's B2B food-benefit platform. Project facts (build, run, deploy, stack, infrastructure ids, domain rules):
[CLAUDE.md](CLAUDE.md). Ioustinos's operating rules and other project notes:
[docs/PROJECT-NOTES.md](docs/PROJECT-NOTES.md).

## Read at start, by role (then your ticket; nothing else until a task needs it)
| Role | Files |
|---|---|
| Task Manager | [docs/team/COMMON.md](docs/team/COMMON.md), [docs/team/TM.md](docs/team/TM.md) (it names its state files) |
| Lane (Dev App, Dev Engine, Dev Caterplan, Data) | [docs/team/COMMON.md](docs/team/COMMON.md), [docs/team/LANES.md](docs/team/LANES.md), your lane file: [dev-app](docs/team/dev-app.md), [dev-engine](docs/team/dev-engine.md), [dev-caterplan](docs/team/dev-caterplan.md), [data](docs/team/data.md) |
| QA | [docs/team/COMMON.md](docs/team/COMMON.md), [docs/team/QA.md](docs/team/QA.md) |
| Independent session | [docs/team/COMMON.md](docs/team/COMMON.md), [docs/team/TM.md](docs/team/TM.md), [TEAM-PROCESS](docs/TEAM-PROCESS.md) §1 «Independent session», its own HANDOFF row |

Read on demand, not at start: [docs/TEAM-PROCESS.md](docs/TEAM-PROCESS.md) (lanes, pipeline, release),
[docs/TEAM-CHATS.md](docs/TEAM-CHATS.md) (start, route and close chats), `docs/REUSE-MAP.md` (by `grep`, one row).
Team setup (once): skill `dev-team-process`, `references/tm-setup.md`.

## Dev and QA: the 7 rules (Ioustinos, 2026-12-16)
**Dev**
1. Finish and test the whole ticket, then send QA one short message. The report goes on the ticket.
2. When you finish a ticket, look at your lane's Todo list. If you have more tickets there, build them too, then send
   them all to QA together. If there are none, send the one you have. Send a ticket on its own only when someone is
   waiting for it: Ioustinos, or another lane.
3. After sending, do not change that work until QA answers.
4. FAIL: fix every point, then send it back once.

**QA**

5. Write the findings once, on the ticket. Send the dev one line: ticket, PASS or FAIL. No copy to the TM.
6. Small notes on a PASS do not get their own round; they go with the dev's next handover.

**TM**

7. Hears only: ticket finished (one line from the dev), stuck, or a decision for Ioustinos. Production and paid steps
   still need his yes, through the TM.

## Essentials
- `main` (company-fooding.netlify.app) and `caterplan` (caterplan.netlify.app) are production; `dev` is the
  working branch (https://dev--company-fooding.netlify.app). ONE database for local, the dev site and production.
- The push guard (`.claude/hooks`, `.claude/settings.json`, `block-main-push.sh caterplan`) runs in Claude Code
  only: a Codex chat keeps the same rule in words: no push to `main` or `caterplan` without the TM's approval file
  naming the sha (`<sha>` = `main`, `<sha> caterplan` = `caterplan`).
- Show before execute, stage exact paths, deal rules live in the database, migrations by file: `docs/team/COMMON.md`
  and [docs/PROJECT-NOTES.md](docs/PROJECT-NOTES.md).
- Decisions for Ioustinos live in `FOR-IOUSTINOS.md` in the repo root (excluded in `.git/info/exclude`, never
  committed; skill `decisions-page`; the TM writes it).
