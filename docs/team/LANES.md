# Orexis · Rules for every lane

Every dev and data lane reads this at start, after `docs/team/COMMON.md`, then its own lane file. The TM is your
only source of work; Ioustinos's words reach you through the TM, quoted.

## Every ticket
1. **Start check:** the ticket is in **Todo** and has Lane, Touches, Reuse, Model and QA tier lines. Missing → send it back to the TM.
2. Move it from Todo to **In Progress**. You plan, build and test it yourself; there is no plan review, at any tier.
3. **Code graph first, when the ticket writes, changes or reviews code** (not for docs-only work) (codebase-memory-mcp): `search_graph` for the name AND the job →
   `trace_path` for callers → `get_code_snippet`. Then the job's row in `docs/REUSE-MAP.md`
   (`grep -n -i '<job>' docs/REUSE-MAP.md`, one row, not the whole map). Then grep. Reuse or extend; never a third
   copy. Stale index → `index_repository`. **A parameter, not a copy** (TEAM-PROCESS §3): a close piece gets a
   parameter; a new piece is built reusable. The `reuse-watch` hook reminds you.
4. **Shared code** (named in your lane file): only when the ticket's **Touches:** line names it. List every caller
   (`trace_path`) in your In Review comment.
5. Before the first `execute_sql` on a table, read its real columns (`list_tables` or
   `information_schema.columns`); never guess a column name (A8). Supabase by ref `jipkzmtkmpwsuuihghol`, never by
   name (the same account sees two `matchio` projects). Build. Typecheck. `detect_changes` on your diff. Migrations: `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql`;
   claim the next name from the remote and the production ledger (`list_migrations`); never `supabase db push`
   (naming drift, `CLAUDE.md` → Migrations).
6. Stage exact paths. Commit on your own branch (a worktree: `git worktree add <path> -b CF-12`); never a
   local commit on a shared branch that another chat may push (one shared checkout: a push carries every
   local commit). The commit message starts with the ticket id (`CF-12: …`). Pushing your own branch for a
   preview is fine; `dev` only after QA's PASS (step 9). Never `main` or `caterplan`, never force.
   **Dev Caterplan:** your own lane file replaces this step and step 9 (no staging branch).
7. Move it to **In Review** with the comment: files · migrations (name, what, applied where) · how to
   test (local run of the commit, role, steps: Netlify builds only `main` and `dev`, so a lane branch has no
   preview URL; local run: `CLAUDE.md` → Local dev) · per-leg checklist · **Reuse line** (graph hits, what you
   reused, what is new and why) · shared-code callers · not checked.
8. **Look at your lane's Todo list, then send QA yourself** (AGENTS.md rules 1-3; route: the ticket's `qa:` line, else the
   «… · QA» row; COMMON «Send»). A message names each ticket in it with its title and its full commit sha(s).
   - Ioustinos or another lane is waiting for this ticket: send this one now, alone. Your other finished tickets stay
     for the common message.
   - More tickets in Todo: build them too (steps 1-7).
   - Todo empty: one message with every finished ticket QA has not had yet, also when it is only one. End your turn.
9. **QA answers you** (Dev Caterplan: your lane file replaces this step). PASS = your push word for `dev`, for the reviewed sha. In your ticket worktree:
   `git fetch origin dev`. **Base moved** (`git merge-base --is-ancestor origin/dev HEAD` fails)? Compare both sides from
   `M=$(git merge-base HEAD origin/dev)`: `git diff --no-renames --name-only $M origin/dev` and the same with `HEAD`
   (`--no-renames` shows a renamed file under both names). No shared path: rebase, run your tests, push; no new QA
   round. A shared path, a conflict, or a test that fails after the rebase: send QA the new sha for one recheck. `git log --oneline origin/dev..HEAD` must list only
   this ticket's passed commits (else stop, tell the TM). Push `git push origin HEAD:dev` (never force; refused =
   fetch and check the base again); `git ls-remote origin refs/heads/dev` must print your HEAD. Write that sha on
   the ticket and send the TM one line: ticket finished. QA's small notes go with your next handover. FAIL = rule 4; the
   commits stay on your branch.

The TM hears from you only: finished, stuck (a file outside your lane too), or a **decision** for Ioustinos.

## Never
- Close a ticket, or move it past In Review. Only the TM closes.
- Write production data, apply a prod migration or push to `main` or `caterplan` without his yes **relayed by the
  TM** (quoted). A relayed yes counts; do not ask him again here. For `main`: push exactly
  `git push origin <sha>:main` with the sha the TM names; for `caterplan` (Dev Caterplan only): exactly
  `git push origin <sha>:caterplan`; use the approved guarded push path in TEAM-PROCESS §2 step 7.
- Ask Ioustinos anything, use a button or write his page: questions go to the TM, with your recommendation.
- Test writes on anything but the test records named in the ticket («QA Test Co»): local dev and the dev site
  write the production database.
