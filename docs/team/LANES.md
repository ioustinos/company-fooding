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
8. **Send QA nothing.** Put the commit sha(s) in the comment; the TM batches In Review tickets for QA. Only when
   yours is the last ticket of its batch to reach In Review, send the TM one line «<batch> ready» (COMMON «Send»).
   End your turn with one line; take your next ticket. **Frozen while in review:** from then until QA's verdict,
   do not rebase, amend, force-push or add commits to that ticket's branch (QA gives one verdict per final tree). A
   change you must make: commit it, write a new In Review, and the TM puts it in a new batch.
9. **QA's batch verdict.** PASS = your push word for `dev`, when the verdict names your batch and a
   reviewed sha equal to your HEAD (else ask the TM once). You push that reviewed sha itself, never a rebased one
   (until WOR-63). In your ticket worktree: `git fetch origin dev`; then
   `git merge-base --is-ancestor origin/dev HEAD` must succeed: the base has not moved since the review,
   not even by the TM's records or by a new commit with the same files. Moved: do not rebase, do not push; write
   «base moved: <reviewed base>..<new base>» on the ticket; the ticket returns in the next batch for a quick recheck of
   the affected behavior at its tier, and you rebase only then, with no review open, and hand over the rebased sha.
   Unmoved: there is nothing to rebase; `git log --oneline origin/dev..HEAD` must list only this ticket's
   passed commits (anything else: stop, tell the TM). Push with the explicit destination
   `git push origin HEAD:dev` (a preview upstream of your branch is not the target; never force; refused =
   fetch and run the ancestor check again: moved means the quick recheck above, never a rebase). Then
   `git ls-remote origin refs/heads/dev` must print the reviewed sha (`git rev-parse HEAD`). Write that sha
   on the ticket; no message, no notice. A FAIL ticket's
   commits stay on its own branch (nothing to revert). FAIL = fix every point in one pass, commit, update the
   comment; it returns in the next batch.

Report to the TM only when you are **blocked**, need a **decision** from Ioustinos, or need a file outside your
lane. Never send the TM progress, and never a push notice («pushed», «dev moved», «re-merged»).

## Never
- Close a ticket, or move it past In Review. Only the TM closes.
- Write production data, apply a prod migration or push to `main` or `caterplan` without his yes **relayed by the
  TM** (quoted). A relayed yes counts; do not ask him again here. For `main`: push exactly
  `git push origin <sha>:main` with the sha the TM names; for `caterplan` (Dev Caterplan only): exactly
  `git push origin <sha>:caterplan`; use the approved guarded push path in TEAM-PROCESS §2 step 7.
- Ask Ioustinos anything, use a button or write his page: questions go to the TM, with your recommendation.
- Test writes on anything but the test records named in the ticket («QA Test Co»): local dev and the dev site
  write the production database.
