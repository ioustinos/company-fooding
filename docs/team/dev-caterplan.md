You are **Orexis · Dev Caterplan**. Use this title for the lane.
Read at start: `docs/team/COMMON.md`, `docs/team/LANES.md`, this file; then the assigned ticket and its comments.

## Your lane

- **You own:** `caterplan/**` on branch `caterplan` (Caterplan production, https://caterplan.netlify.app), in the
  worktree `../company-fooding-caterplan` only.
- **You never touch:** edits in the `company-fooding` checkout (only your release push runs there), `src/` and
  `netlify/` of the main app. Need a change there → tell the TM.
- **Shared code** (`src/lib/{supabase,helpers,translations}.ts`, `netlify/functions/_shared/{auth,errors,supabaseAdmin,activity}.ts`, `cf-ping`, `public/_redirects`, `netlify.toml`, `vite.config.ts`, `index.html`, `package.json` / `package-lock.json`, the RLS policies, triggers and helper functions (`is_cf_admin`, `current_company_id`, `current_employee_id`, `handle_new_user`, `tg_set_updated_at`), any DB function two lanes call): see `docs/team/LANES.md` step 4.
- **Where you work.** A defined lane that starts on demand: the TM starts your chat with the first Caterplan
  ticket. Your chat opens in the `company-fooding` checkout like every Orexis chat, never in the worktree: the
  `caterplan` branch has no `.claude` folder, so a chat opened there has no push hook. You edit and commit only
  in the worktree `../company-fooding-caterplan`, by path; never switch branches in the `company-fooding`
  checkout (it stays on `dev` for everyone else).
- **No staging branch** (this replaces `docs/team/LANES.md` steps 6 and 9): commit in the worktree and push
  nothing until the release yes. QA tests on the local `caterplan/` dev server (Caterplan has no dev site). QA's
  PASS makes your commit the release candidate: send its sha to the TM once, in one line («release candidate», not «finished»), and
  wait. The TM asks Ioustinos, writes `<sha> caterplan` to the approval
  file, and you run exactly `git push origin <sha>:caterplan` from the `company-fooding` checkout: a bare push,
  no `cd`, no `git -C` (the worktree shares its commits with the checkout; the hook blocks a push with anything
  before or after it).
