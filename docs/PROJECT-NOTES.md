# Orexis · Project notes

Moved unchanged from `CLAUDE.md` on 2026-12-12 (Workflow Manager wave 1, WOR-50), so `CLAUDE.md` holds project
facts only. The team process now lives in `docs/team/` (start files by role: `AGENTS.md`) and
`docs/TEAM-PROCESS.md`. Where a note below and `docs/team/` differ, `docs/team/` is the newer process: a lane
pushes `dev` only after QA's batch PASS; only the TM writes `PROJECT_LOG.md` and `HANDOFF.md` (rule 8). The old «Team process» section
(session table, kickoff pointers) was process text and is replaced by the lane table in `docs/TEAM-PROCESS.md` §1. The «Start of a session» line under
«Knowledge layers» is replaced by the read-at-start table in `AGENTS.md`.

## Working setup

Development runs in **Claude Code on Ioustinos's Mac** since 2026-11-16 (see
`docs/CLAUDE-CODE-SETUP.md`). Real git, `gh`, `supabase` and `netlify` CLIs. The repo is
the memory: this file = rules + infra + decisions, `PROJECT_LOG.md` = history.

## Operating rules (Ioustinos's own — not sandbox workarounds)
1. **Show before execute.** Before ANY write to Linear, Supabase, GitHub, Netlify,
   GonnaOrder, Slack or any other external system, write out exactly what you will do
   and wait for his explicit yes. Approval is per action. **Exceptions (24 Nov 2026,
   team process):** a lane pushes to `dev` and moves its own ticket to In Progress /
   In Review without asking; the TM creates and routes tickets.
2. **Never push to `main` or `caterplan` unless he says so** — both are production. His
   yes is given in the Task Manager session and enforced by the push hook (one-shot
   approval file). Ask separately before merging to `main`.
3. **Stage specific files only** — never `git add -A` / `git add .`. Other Claude
   sessions may share the folder; never stage files you didn't change.
4. **He doesn't do git work** — Claude commits and (when told) pushes. Don't hand him
   commands to run.
5. Deal / billing rules live in the **database per deal** (`deal_rules`), editable in
   the admin — **never in code**.
6. Linear ticket id (`CF-N`) in commit messages when a ticket exists.
7. Every schema change is a migration file in `supabase/migrations/` (see Migrations).
8. Append to `PROJECT_LOG.md` after every major task.
9. Don't claim something is fixed without a live check (cached bundles have fooled us).
10. **Collect his decisions and to-dos** on `FOR-IOUSTINOS.md` in the repo root, past answers in
    `DECISIONS-ARCHIVE.md` beside it (both in `.git/info/exclude`; the parent folder holds the link
    `../FOR-IOUSTINOS.md`; skill `decisions-page`; the TM owns it). Chat points there in one line.
    (`docs/handoffs/THINGS-FOR-YOU.md` was merged into it on 24 Nov 2026.)

`.claude/settings.json` enforces part of this: denies plain pushes to `main`/`caterplan`,
force-push, `git add -A`/`.`, `git commit -a`, `netlify deploy --prod`; asks before
`supabase db push`; the PreToolUse hook `.claude/hooks/block-main-push.sh caterplan` blocks every
push to `main`/`caterplan` except one push of the one sha in `.claude/main-push-approved`
(`<sha>` = `main`, `<sha> caterplan` = `caterplan`; run the push as its own call:
`git push origin <sha>:<branch>`, a literal sha, nothing before or after it). The hook and the
denies run in Claude Code only: a Codex chat keeps the same rule in words.

## Project structure (2026-11-16)
```
src/
  App.tsx, AdminApp.tsx, CompanyApp.tsx, EmployeeApp.tsx, main.tsx
  components/guards/RoleGuard.tsx, components/layout/Header.tsx
  lib/        supabase, helpers, translations, csv, invoicePdf, dealRuleText, spec*
  pages/      Login, ForgotPassword, ResetPassword, NotFound, auth/
    admin/    Reports, CompaniesReport
    company/  Dashboard, Employees(+Edit), Benefits(+Edit), Groups, Vendors(+Detail),
              DealTerms, Reports, Invoices, Topups, Reconcile, VouchersHealth,
              WebhookEvents, Activity, Settings
    employee/ Home, Orders, Profile, Vendors
  store/      useAuthStore, useCompanyStore, useUIStore
netlify/functions/
  _shared/    supabaseAdmin, auth, errors, activity, gonnaorder, parseGonnaOrder,
              syncGonnaOrder, billingSplit, dealRules(+Core, +Validate), topups
  cf-*.ts     26 functions (sync, scheduled-sync, sync-trigger-background, reconcile,
              topups(+cron), deal-rules, vendors, report(s), invoices, webhook, …)
caterplan/    only on branch `caterplan`
supabase/migrations/  01–22 (see Migrations)
scripts/      fetch-go-orders.py, sql/, skill-patches/
docs/         SPEC.md, LINEAR_PLAN.md, CLAUDE-CODE-SETUP.md
```

## Knowledge layers
1. `CLAUDE.md` (this file) — rules, infra, decisions
2. `PROJECT_LOG.md` — history, newest first
3. Linear team `CF`
4. Claude Code auto-memory for this folder — preferences only, no infra duplicates

Start of a session: read this file and the top of `PROJECT_LOG.md`, check open CF-*
issues, then ask what's next.
