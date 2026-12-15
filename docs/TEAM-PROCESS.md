# Orexis · Team process (approved by Ioustinos 24 Nov 2026; batch QA from wave 1, 2026-12-12)

6 lanes. One Task Manager routes work. Each lane keeps its own batch chats.
Orexis differences from the shared template: no client channel (no 3port), **a dev site that shares the production
database** (https://dev--company-fooding.netlify.app, since 4 Dec 2026), **one database**, and **two production
branches**: `main` (the Orexis app) and `caterplan` (the Caterplan site).
Resolve conflicts with the project instructions before applying changed rules.

---

## 1 · Lanes

| # | Lane title | Default agent / model / effort | Start file (with `docs/team/COMMON.md`) | Writes | Never |
|---|---|---|---|---|---|
| 1 | **Orexis · Task Manager** | Claude Code · Opus 5.5 · default effort | `docs/team/TM.md` (setup: skill `dev-team-process`, `references/tm-setup.md`) | Linear `CF` tickets, HANDOFF / PROJECT_LOG, `FOR-IOUSTINOS.md`, approval file | product code, prod writes |
| 2 | **Orexis · Dev App** | Claude Code · Sonnet 5.5 · default effort | `docs/team/LANES.md` + `docs/team/dev-app.md` | screens, shells, store, components + admin CRUD functions and their migrations (list in the lane file) | Engine files, `caterplan/` |
| 3 | **Orexis · Dev Engine** | Claude Code · Sonnet 5.5 · default effort (Opus 5.5 for hard tickets) | `docs/team/LANES.md` + `docs/team/dev-engine.md` | GonnaOrder sync and webhook, top-ups, deal rules, billing, reports and their migrations (list in the lane file) | App screens, `caterplan/` |
| 4 | **Orexis · Dev Caterplan** | Claude Code · the TM picks when it starts the lane | `docs/team/LANES.md` + `docs/team/dev-caterplan.md` | `caterplan/**` on branch `caterplan`, in the worktree `../company-fooding-caterplan` only | edits in the `company-fooding` checkout (only its release push runs there, §2 step 7), `src/`, `netlify/` of the main app |
| 5 | **Orexis · Data** | Claude Code · Sonnet 5.5 · default effort | `docs/team/LANES.md` + `docs/team/data.md` | SQL, data repair, imports, backfills, reports, `scripts/sql/**` | `src/`, `netlify/`, `caterplan/`, styles |
| 6 | **Orexis · QA** | Claude Code · Opus 5.5 · default effort | `docs/team/QA.md` | ticket comments, `docs/REUSE-MAP.md`, `docs/REUSE-PROPOSALS.md` | code, data, statuses |

All lanes are Claude Code chats in Paradev; there is no Codex lane. The models above are defaults: the TM's
«Active routes» table in `HANDOFF.md` holds the exact model per chat, and every chat opens in the
`company-fooding` checkout (branch `dev`), none in the parent `Orexxis` folder.

**Dev Caterplan is a defined lane that starts on demand:** the TM starts its chat with the first Caterplan
ticket, in the `company-fooding` checkout, never in the worktree (the `caterplan` branch has no `.claude` folder,
so a chat opened there would have no push hook). It works in its own git worktree (`../company-fooding-caterplan`,
branch `caterplan`), never switches branches in the shared checkout, and has no staging branch: its work stays
local (commits in the worktree) until the release yes.

Use [TEAM-CHATS](TEAM-CHATS.md) for model selection, launch, direct routing and chat close-out.
The TM records the active chat per lane in HANDOFF. Each lane chat takes one active ticket at a time
(parallel work: below), and related tickets can share a batch and chat. An epic gets its own lane, or
an independent session (below), on Ioustinos's word.

**Batch QA.** A lane plans, builds and tests its ticket alone (no plan review, at any tier), commits on its
own branch, writes its In Review and sends QA nothing. When a batch is in review, the TM sends QA ONE message
(batch name, tickets, commits). QA checks them together and sends ONE verdict per batch: each lane its own
lines, the TM one summary. Put the evidence on the ticket; a message carries the title, the step and where
the detail is. **No notices** («pushed», «dev moved», «re-merged»): a chat reads git. **No forwarding:** a
replaced chat forwards nothing; the sender reads the route again and sends once to the new chat. **One route
per item:** the TM never restates to QA what a lane already put on the ticket.
**One verdict per final tree.** The tree under review is each ticket's reviewed sha in the TM's batch message.
From the batch message until the verdict the lane does not rebase, amend, force-push or add commits to that
ticket's branch; a change means a new In Review and a new batch (the old batch's verdict is then refused for that
ticket). QA answers with the batch verdict only, naming the batch and each reviewed sha; holds, relays and FYIs
are not sent to QA. (Foodeye, 12 Dec 2026: 79% of send → verdict time was the queue; 11 trees for 7 tickets; WOR-62.)

### Parallel work in one lane

A chat runs one turn at a time; messages sent to it wait in a queue. This is the one canonical rule
for parallel work; other files point here. Three ways, nothing else:
- **QA helper agents.** For checks that do not depend on each other (for example two tickets from two
  lanes), QA may start helper agents in the background. Each helper gets the ticket path, the tier,
  what to check, and these limits: read and run only, no edits in the repo (scratch files only); the
  browser and focus limits of §3 «Never take focus» (headless browser, close what it opens); the
  secrets limit of §3 (no secret in tool output: no process listing with arguments, no environment dump); a
  data write only on a test record the ticket names, and never one that another helper writes. A
  check that needs a visible browser stays with the QA chat and needs his grant word (§3). QA reads
  each helper's evidence, then alone writes, posts and sends the verdict. A helper's steps do not
  show in the chat's journal, so QA names each running helper (ticket, what it checks) in its reply.
  Claude Code: a background helper agent. Codex: only where its build has helper agents; otherwise
  QA works in order.
- **A second QA chat** «Orexis · QA 2», when the queue stays long. Only on Ioustinos's yes (button
    and page item). Same kickoff, its own HANDOFF route row. The TM names on each
  ticket which QA gets it, in a `qa:` line. `docs/REUSE-MAP.md` keeps one writer: QA 2 puts its map
  rows in its verdict and QA adds them.
- **A second dev chat** «Orexis · Dev <Lane> 2», only when the two tickets' **Touches** do not
  overlap (one shared checkout). Same yes and route row as QA 2.
Start and route steps: TEAM-CHATS, «Start and route chats».

### Independent session (on Ioustinos's word)

Sometimes Ioustinos wants to run one piece of work himself, without the TM in between (first case:
Fitpal «EPIC: AI admin»). Then the TM starts an **independent session**. This is the one canonical
definition; other files point here.
- **Start:** only the TM starts it, only on his word (start, route and end steps: TEAM-CHATS,
  «Independent session»). Title «Orexis · <Name>», for example «Fitpal · AI Admin».
- **He talks to it directly.** All his prompts and all its dev work stay in that chat.
- **It does the TM jobs for its own work:** writes its own tickets (same lines: Lane, Touches, Reuse,
  Model, QA tier), asks him with the button, keeps its own page, gets his yes for main pushes and prod
  work in its own chat (his yes there counts as given in the TM session; it writes the approval file
  itself and pushes through the same guarded path), closes its own tickets after verification.
- **It uses the team QA directly.** It sends QA its own batch (one message); QA's batch verdict comes back
  to it, not to the TM. QA still flags a twin to the TM as well.
- **Its own page:** `FOR-IOUSTINOS-<NAME>.md` and `DECISIONS-ARCHIVE-<NAME>.md` in the repo root
  (in its own worktree: that worktree's root), git-excluded, same format and show step as the TM's page (`decisions-page` skill, «Where»).
  `<NAME>` is the session name in capitals, for example `FOR-IOUSTINOS-AI-ADMIN.md`. The TM's page does
  not repeat its items.
- **Files:** its row in the HANDOFF «Active routes» table names the files it works on (TEAM-CHATS
  «Independent session»). The TM checks that row before it gives a file to a lane; a shared file is still held by one chat at a time.
- **All other rules apply:** code graph and reuse first, shared files, stage exact paths, ticket
    titles, writing style, and no fresh chats (it compacts in place, §6; it asks him «Compact this chat now?» itself).
- **End:** on his word or when the work is closed. It writes a close-out note to the TM (what shipped,
  what is still open); the TM logs it, moves open items to `FOR-IOUSTINOS.md` and removes its HANDOFF row.

### Shared code — the border between lanes

Shared = `src/lib/{supabase,helpers,translations}.ts`, `netlify/functions/_shared/{auth,errors,supabaseAdmin,activity}.ts`,
`cf-ping`, `public/_redirects`, `netlify.toml`, `vite.config.ts`, `index.html`, `package.json` /
`package-lock.json`, the RLS policies, triggers and helper functions (`is_cf_admin`,
`current_company_id`, `current_employee_id`, `handle_new_user`, `tg_set_updated_at`), and any DB
function two lanes call.
- The ticket names every shared file or function it will touch. The TM writes this in **Touches:**.
- **Only one lane holds a shared file at a time.** The TM serializes. If two need it, one waits.
- A change to shared code lists **every caller** (code graph `trace_path`) in the In Review comment.
- QA tests every caller side when shared code changed.

---

## 2 · Pipeline (every task)

1. **Intake.** Source: Ioustinos in chat.
   **Work starts only on Ioustinos's word.** A bug he hands over in chat is that word.
2. **Investigate (TM, through a helper agent).** The TM runs it in a subagent and keeps only the
   conclusion, not the files. Root cause with file:line or function name. Check live data read-only
   (Supabase by ref `jipkzmtkmpwsuuihghol`, never by name).
   Check the tracker for duplicates. Find the second number that should agree before any number
   reaches Ioustinos. **Reuse scan:** code graph first — list the existing functions/components this
   work must use; name any twin.
3. **Ticket** in Linear (team `CF`, project «Company Fooding — MVP v1»). Contains: source · what happened · cause with file:line · fix
   steps · acceptance checkboxes · **Lane:** · **Touches:** shared files · **Reuse:** what to use,
   which twin to fix · **Model:** lane default (a different one only by his word) · **QA tier:** 1 / 2 / 3 · open questions. Big asks:
   parent ticket plus sub-issues, one lane each.
   Tier 3 and a model suited to the risk for: payments, auth/permissions, migrations with backfill, concurrency, shared code
   with many callers, an unclear cause. Tier 1: copy, style, a small one-lane fix with no data.
   **States:** a new ticket is in **Backlog**. It moves to **Todo** («ready for a lane») only when it has
   all the lines above (source, cause, fix, acceptance, Lane, Touches, Reuse, Model, QA tier); only the TM
   (or an independent session, for its own tickets) moves Backlog → Todo. The lane moves Todo → In Progress at its start check.
   **No tracker team** (the project has none, e.g. a local `docs/TASKS.md`): the same states and the same
   who-moves-what apply to the tracker file; comments go under the ticket in that file.
4. **Dev or Data.** The TM sends the ticket to
   the right lane with a two-line summary. Verify the approved model choice on the chat before
   dispatch, using the TEAM-CHATS model rules.
   **Start check (lane):** the ticket is in **Todo** and has Lane, Touches, Reuse, Model and QA tier lines. Missing → send it back to the TM, do not start.
   The lane moves it to **In Progress**, builds and tests it alone, commits on its own branch (Netlify builds only
   `main` and `dev`, so a lane branch has no preview; `dev` only after QA's PASS; Dev Caterplan: commits in its
   worktree, no push, see 7), and stops at **In Review**.
   In Review comment: files changed · migrations (name + what it does + applied where) · how to test
   (URL, role, steps) · per-leg checklist · **Reuse line** (graph hits, what was reused) · shared-code
   callers · commit sha(s) · not checked. **The lane sends QA nothing:** the TM batches In Review tickets.
   Only the last ticket of a batch to reach In Review tells the TM one line, «<batch> ready».
5. **QA.** The TM sends QA one message per batch. QA checks each ticket at its tier's depth (QA.md «QA tiers»:
   tier 1 = spec, reuse, typecheck and build, one look; tier 2 = plus the touched suites; tier 3 = the full check;
   each tier says what it does NOT run). Shared evidence counts only for the tree that was built and ships; a join
   gets its interface and callers checked. The checks:
   (a) code against the spec: correctness, typecheck, the project's hard rules;
   (b) **reuse, every time** — re-run the lane's graph search; the Reuse line exists and is true;
   (c) screens for the roles the tier names (super admin, company admin, employee), on a local run of the commit
       (`netlify dev`, `CLAUDE.md` → Local dev; local dev writes the production database, so only on «QA Test Co»);
       after the PASS push the dev site; after release https://company-fooding.netlify.app **read-only**.
       Caterplan: the local `caterplan/` dev server (no dev site), then https://caterplan.netlify.app after release;
   (d) data: re-run the counts, read the rows back, find a second number that must agree;
   (e) shared code: every caller side;
   (g) **better way**: wrong layer, extra queries, missed edge cases, silent failures, missing
       transactions, UI-only permission checks — each «must fix» (FAIL) or «suggest» (note);
   (f) not checked: what and why.
   QA posts **PASS / PASS WITH NOTES / FAIL** on each ticket and sends ONE verdict for the batch. QA never
   changes the status. Once per batch it reads git: each earlier PASS is pushed.
6. **Verdicts.** A FAIL, with every must-fix point at once, goes to the lane only; the fix returns in the
   next batch (no single-ticket recheck loop). The TM gets the batch summary; QA marks new work there (new
   scope, a new ticket, a product decision). **QA's PASS is the lane's push word for `dev`**
   (Dev Caterplan has no staging branch: its PASS makes the release candidate): the lane pushes only that ticket's passed commits from its ticket branch, with the explicit destination
   (`git push origin HEAD:dev`, never force), checks that the remote head equals its HEAD, and writes the commit on
   the ticket, with no message (LANES step 9). The PASS is for the reviewed sha on an unmoved base, and the
   lane pushes that sha itself: when the fetched `dev` is not an ancestor of the reviewed HEAD (any move,
   the TM's own records included; LANES step 9), the lane neither rebases nor pushes and the ticket returns in the next batch for a
   quick recheck of the affected behavior at its tier (until WOR-63 adds a safe carry-over). A FAIL ticket's commits
   stay on their own branch. The fix returns in the next batch.
   The TM pushes its own record commits (`HANDOFF.md`, `PROJECT_LOG.md`) at once, so no lane push carries them; between a
   PASS and that lane's push it holds them, until WOR-63 (a record push moves the base, see above). Product or data
   decisions go to Ioustinos through the TM as one question with the TM's recommendation.
7. **Promote to main.** Main and production need his yes, asked once per batch. The TM sends «promote <tickets> to main» (or «to caterplan») to the lane. The lane checks every
   migration is applied on production (Supabase MCP `list_migrations` on `jipkzmtkmpwsuuihghol`; every new
   file's name must be in the ledger), prepares the release, and reports: commit
   sha, commits, prod migrations in order with SQL, backfills with before counts.
   **The TM shows Ioustinos a release table** (tickets · commits · migrations · QA verdict · notes).
   **He says yes in the TM session** (an independent session runs this step itself, §1). The TM writes the full sha to `.claude/main-push-approved` and
   tells the release lane to push through the configured guarded path. It pushes exactly
   `git push origin <sha>:main`: a literal sha, no quotes, no variable, nothing before or after it, no
   second command or refspec. The hook allows that one push, then deletes the approval; every other push
   naming main (quoted, `heads/main`, `--all`, `--mirror`, compound) is blocked. **Another production
   branch** (the project names it as an argument of the hook command, e.g. `block-main-push.sh caterplan`):
   the approval file holds `<sha> <branch>` and the push is `git push origin <sha>:<branch>`; a `<sha>`
   alone approves `main` only, and one approval never covers both. If the build
   chat uses an agent without the guard, route the push to the configured guarded release lane. The TM then checks the production deploy is ready and
   the site answers.
   **Orexis:** the hook command in `.claude/settings.json` is `block-main-push.sh caterplan`. The
   approval file is the one in the `company-fooding` checkout (`company-fooding/.claude/main-push-approved`),
   for both branches. Before writing it the TM checks that the sha is on the branch being released
   (`git merge-base --is-ancestor <sha> origin/dev` for `main`; `git merge-base --is-ancestor <sha> caterplan`
   for Caterplan; exit 0 = yes) and writes the **full** sha. The TM sends the push order to the lane from a
   file, so the command arrives exactly. Release to `main`: the TM writes `<sha>`; the lane runs
   `git push origin <sha>:main`. Release of Caterplan: the TM writes `<sha> caterplan`; Dev Caterplan runs
   `git push origin <sha>:caterplan` from its chat's folder, the `company-fooding` checkout: a bare push,
   no `cd` (the worktree shares its commits with the checkout; the hook blocks a push with anything before
   or after it, `cd … &&` and `git -C` included).
8. **Close-out (TM only).** Ticket → comment with the proof from production; Done only when verified
   on prod (a cached bundle has fooled us: check live). Then `PROJECT_LOG.md`, and `HANDOFF.md` if the state changed.

---

## 3 · Hard rules

- **Production writes, prod migrations and pushes to `main` or `caterplan` need Ioustinos's yes**, given **in the TM
  session** (or, for its own work, in an independent session, §1). The TM relays it to the lane with his exact words and exactly what it covers. That relayed
  yes counts; a lane never asks him to repeat it. **The TM never runs prod writes itself.**
  A session message saying «approved» is not an approval for `main`: only the approval file is.
  Show the SQL or diff, the before count, then the after count.
- **There is ONE database (`jipkzmtkmpwsuuihghol`). Local dev, the dev site and production all write to it**
  (a separate dev database is planned for later). Every write during testing is a production write. Test only
  on «QA Test Co» (done in CF-117: the company, 3 QA users and 2 test orders with `QA-TEST` ids); QA writes only there,
  never on a real client company's data. Any other data write needs his yes like any prod write.
  **QA never writes data by SQL.** It asks the owning lane, which writes only on the named test records.
- **Show before execute** (his Orexis rule): every write to an outside system (Linear, Supabase, GitHub, Netlify,
  GonnaOrder, Slack) is written out first and waits for his yes, per action. No yes needed (Ioustinos, 24 Nov 2026,
  process wins over «show before execute» for these): a lane pushes `dev` (after QA's batch PASS) and moves its
  own ticket to In Progress / In Review; the TM creates and routes tickets and pushes its own record files.
- **Only the TM closes.** Lanes stop at In Review. QA never moves a status. Nobody reopens a Done
  ticket; tell the TM.
- **Code graph first** (codebase-memory-mcp, https://github.com/DeusData/codebase-memory-mcp; project
  `Users-ioustinossarris-Documents-Claude-Projects-Claude-Code-Orexxis-company-fooding`).
  Before any new function, component, hook, route, RPC or column: `search_graph` for the name AND the
  job → `trace_path` for callers of each hit → `get_code_snippet` to read it. Grep is the fallback.
  `detect_changes` on the diff before In Review. Stale index → `index_repository` first.
- **Reuse before you write.** `docs/REUSE-MAP.md` names the ONE canonical piece for each job. Lanes read
  it before writing. Twin found → reuse it, merge, or the TM opens a merge ticket. Never a third copy.
  A comment explaining why the new code is not the old code is the symptom, not a reason.
- **A parameter, not a copy.** Before any new function, component, hook or SQL function: search the code
  graph by name AND by job, then the reuse map. A close piece exists → extend it with a parameter (with a
  default, so its callers keep working); never a copy for a small difference. A new piece is right →
  build it as a reusable component or function, and name it in the Reuse line (QA adds its map row).
  Example (Matchio MTC-562): nine player-search functions (`admin_players`, `_v2`, `_v3`, `_v4`, four
  counts, `admin_search_players_all`), each a copy for one new filter. One used limit 8, another limit
  25 with a different order, so a player showed on one screen and not on the other. They became ONE
  function; the real differences became four parameters. Reminder at write time: the `reuse-watch.sh`
    hook (Claude Code), installed by the dev-team-process skill. **The check:** QA runs `reuse-check.sh` on each
  batch's git diff (every route: tool, shell script, Codex), answers every new definition (reused / twin / new
  with a reason), and writes the map rows before the verdict; a twin without a reason is a FAIL (QA prompt (b)).
- **Shared folder.** The `company-fooding` checkout is shared; every ticket is built and committed on its own branch
  in its own worktree (LANES step 6), never on a shared branch; Dev Caterplan keeps its own worktree. Stage exact
  paths only. Push only as LANES step 9 says. Never
  force-push. **When a ticket exists, the commit message starts with its id** (e.g. `CF-12: …`).
- **Migrations.** New files: `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql`. **Never
  `supabase db push`** until the local files are renamed to the remote versions (naming drift, see
  `CLAUDE.md` → Migrations). Apply on prod only with his relayed yes, through the Supabase MCP
  `apply_migration` with the same name as the file. Claim the next name from the remote branch and the
  production ledger (`list_migrations`), not from memory.
- **Test emails** go only to `ioustinos+cf-qa-<role>@wecook.gr`. QA signs in with a magic link, read
  through the `google-ioustinos-wecook` mailbox connector.
- **Never take focus from Ioustinos unless he asks** (his words, 2026-12-03: «generally never remove
  focus unless asked for»). Every lane, QA and **helper agent**, every project, Claude Code and Codex.
  Rule of thumb: **visible is fine, in front never, what you open you close.**
  - **Never, unless he asks:** keys, clicks or typing into a visible pane or any of his windows;
    `paradev browser open|extensions|import-login|cdp`; `paradev panes` verbs other than
    `open … --background` and `list`; `sessions open` or `workspaces open` without `--print`; macOS
    `open` or `open -a` (even `open -g` took the front, tested 2026-12-03), `osascript` activate or
    GUI scripting; computer use (Claude, Codex, Peekaboo, Cua); a headed Playwright or Chrome.
  - **Safe forms:** the test browser is `chrome-devtools` (headless, isolated); your own pane only
    with `--background`; give him a link (`sessions open --print`) instead of opening anything.
    `sessions create` only where the process calls for a new chat (lane start, /fresh-chat, his
    approval); it takes no focus (his test, 2026-12-03: no switch, no tab to the front, typing not
    lost).
  - **Close what you open** (his words: «close the unused»): keep the page ids you opened; close
    exactly those, also after a failed test; close the context you created; never close a page you
    did not open. A Chrome that runs for hours and is not yours: tell the TM, never kill it.
  - **When he asks:** Claude in Chrome and any step above need his grant: he types `FOCUS OK` in
    that chat himself. It lasts 10 minutes and covers that chat's helpers. The TM never relays it;
    it tells him the word itself and the chat to type it in (its own reply to him may hold it). Never
    send the word to a chat: the guard denies it.
  - **Helpers inherit it.** Every helper prompt says: «You inherit «Never take focus» (TEAM-PROCESS
    §3): headless browser only, close every page you open, list what you closed in your report.»
  - **Kept by** the focus guard hook (`focus-guard.sh`, PreToolUse + UserPromptSubmit, Claude Code
    and Codex, installed on this Mac 2026-12-03). A deny is the rule speaking: use the safe form it
    names; never route around it (script file, `$(cat …)`, a split word). The guard is a net, not a
    lock (bypasses: Workflow Manager `docs/HARNESS.md` §6.5); the rule holds where it does not see.
- **Ask with a button, context inside it:** the TM's rule (and an independent session's): `docs/team/TM.md` «Ask with a button». Lanes and QA never ask him.
- **Secrets stay out of tool output.** A password or token never goes on a command line: a command
  line is readable by every process on the machine, the environment by every process of the same user,
  and both land in the tool output, the transcript on disk and the model provider's logs. Pass it
  through a file with mode 0600 (`PGPASSFILE` for `psql`) or through stdin (`--password-stdin` or a
  value the tool reads itself), never as an argument and never inside a URL on the command line.
  Never let a secret reach tool output, **at any time**, not only while a database client runs (a shell
  that loaded `.env.local` holds its secrets): no process listing that shows arguments or environment
  (`ps -ef`, `ps aux`, `ps -o args` or `command`, `ps eww`, `pgrep -fl`, `pgrep -af`), no environment
  dump (`env`, `printenv`, `set`, `export -p`), no printing of an env file or a secret value
  (`cat .env.local`, `grep KEY .env`). A script that reads command lines and prints only a pid, a port
  or a yes/no is fine. Helpers inherit this: say so in their prompt. A secret shows in output anyway →
  stop, tell the TM at once; rotating it is Ioustinos's decision.
- **No approval prompts from lane commands.** These line shapes **can** stop the lane for his click, even
  in Full access (bypass) mode (transcripts 1–10 Dec 2026, ticket «Approval prompts keep blocking his work»,
  WOR-56; aggregates in the Workflow Manager's `docs/CONNECTORS.md`):
  (a) an `rm` inside a compound line (`cd X && …; rm …`; the `rm` also runs when the `cd` fails); recorded;
  (b) a line Claude Code cannot check: a sourced file (`. .env.local`) or a variable expanded into the command
  («A variable in this command can't be checked before it runs»). Two such cases had no recorded cause (inferred
  from the shape); three Foodeye lines that sourced `.env.local` also matched a recorded project `ask`;
  (c) a `cd` outside the working folders (recorded), or a `cd` in a subshell next to a heredoc fed to an
  interpreter (recorded as the delete check, with no `rm` in the line).
  **Remedy for already-authorized work:** put the steps in a script file in the scratchpad and run it as
  `bash <file>`; a fresh folder comes from `mktemp -d`, never from `rm -rf` and recreate; use `git -C <dir>`
  and absolute paths instead of `cd`. A secret comes from the env file inside the script, never as an argument.
  **Not a way around an `ask`:** a project's `ask` rules (a real `supabase db push`, for example) are his
  deliberate approvals. Never wrap such a command in a script, a variable or `bash -c` to dodge its prompt;
  that prompt is meant. A Foodeye migration dry run keeps its prompt too (it reads the one production
  database; his decision 2026-12-13). Helpers inherit this rule: say so in their prompt.
- **Turns stay short.** Messages sent to a chat wait in a queue while its turn runs (2026-12-04: one TM
  turn ran 92 minutes and 8 messages waited behind it). Rule 1 holds for every chat; rules 2 and 3 are
  the TM's. (1) **A turn never waits.** No `sleep`, no polling, no waiting inside the turn for a
  background job or a lane: start it, end the turn, act on the notification. Ending the turn costs less
  than waiting: one woken turn reads the chat's context from cache once, polling reads it on every poll.
  Codex without a notification: end the turn and say what you wait for; the next message wakes you. (2)
  **Long work goes to a background helper agent.** Any job longer than a few tool calls (reads across
  many files, data checks, long scripts) runs beside the chat and ends by itself; the chat's turn ends
  at once and the helper's notification wakes it. **Delegate only when it saves:** a helper starts with
  its own context (about 15-25k tokens), so a job of a few tool calls stays inline; delegate when the
  job would pull a lot of text into the chat (many files, long logs, data dumps). A read-only helper
  runs on the chat's own model, with a narrow brief and a short return format (no file
  dumps back). A new chat per message is not the answer: it starts cold and can give orders that clash
  with the first chat. (3) **A TM turn over 10 minutes is a defect:** the TM says so in its next
  message, and why. Run `date` at the start of a turn you expect to be long. **An open button question
  for Ioustinos is the one allowed wait.** It does not count toward the 10 minutes. Before you ask, act
  on every message already in the queue. Lanes and QA: rule 1 only; a lane runs a long job (test suite,
  build, deploy wait) in the background; QA may use background helpers within the limits of §1 «QA
  helper agents».
- **A command ends by itself; EAGAIN means stop.** A **short query call** (one that should answer in
  seconds: an API read such as `netlify api`, a status call) runs with a hard end through the shared
  helper: `bash ~/.claude/skills/dev-team-process/references/hard-end.sh 60 <command…>` (Codex:
  `~/.agents/skills/…`). **Never** wrap a build, a test run, a deploy, a migration, a data import or any
  job that is expected to take long: those run without it (in the background when long). Set the limit
  well above the call's normal time (60 s for a call that answers in 2 s). A time-out (exit 124) is
  reported with the command, never retried silently. The helper keeps the output and the exit code; on time-out it
  ends the command's whole process group (children too: `npx` runs the CLI as a child) and exits
  **124**. macOS has no `timeout`, and `perl` alarm + exec ends only the first process. For the Netlify
  API, use the Netlify MCP or `curl --max-time 30` (the token from a file or stdin, never an argument:
  «Secrets stay out of tool output»; the setup skill's `nf()` recipe), not `netlify api`; where `netlify
  api` stays, it runs through the helper. **EAGAIN** in a command
  or a hook («resource temporarily unavailable», «fork: Resource temporarily unavailable»,
  «posix_spawn») means the Mac has hit its per-user process limit. Then every chat's hooks fail open
  and its commands fail. Stop: no retry, tell the TM in one line. The TM counts the dead processes
  (`ps -U "$(id -u)" -o stat= | grep -c '^Z'`) and finds their parent (`ps -U "$(id -u)" -o
  pid=,ppid=,stat=,comm=`, never arguments). **Be sure it is stuck before anything ends:** stuck means
  ALL of these: its result already came back (or it has given no output for a long time), it still
  runs, and its dead children grow between two counts. Only then, and only on Ioustinos's word, the
  TM ends it. A process that is busy and working (a long build, test, deploy, migration, data job) is
  never ended (his words, 2026-12-06: «be carefull not to kill long tasks though. you gotta be sure
  they are stuck»).
  (2026-12-06: one `netlify api listSiteDeploys` call kept running after its result came back and
  held 1,479 dead child processes; a commit and push in another project failed with EAGAIN.)
- **Check before you escalate.** Do not bring Ioustinos what CLAUDE.md, a past decision or a stated
  rule already answers.
- **No unasked work.** Open items go to `HANDOFF.md`, not into offers.

## 4 · Writing style (moved)

- **Every ticket with its title:** `docs/team/COMMON.md` «Safety».
- **Plain, short, the answer first:** the last line of `docs/team/COMMON.md`.
- **To Ioustinos** («Things for you» in one line, file links, the TM's tone): `docs/team/TM.md` «How you talk to him». Only the TM talks to him.

## 5 · Start (moved)

Each role reads only its start files: `docs/team/COMMON.md` plus its role file (the table in `AGENTS.md`).
Verify tools and routes before picking up work.

## 6 · Close a batch

At a verified close-out, capture durable lessons and summarize the result and verification. No fresh chats (his
word, WOR-67): every chat keeps its id and compacts in place, and the transcript is kept. No chat asks for a fresh
chat, starts a replacement or renames a chat to «ARC …». The hook's one reminder brings the question «Compact this
chat now?» («Compact now»: he types `/compact` in that chat; «Keep going»: it compacts by itself later). The
`fresh-chat` skill runs only when Ioustinos himself types `/fresh-chat`. TEAM-CHATS «Chats compact in place».

**Batch marker.** When a batch, epic or release is verified and closed, the TM (or the lane that closed it)
writes one line in its reply: `BATCH CLOSED: <short name>`. It is a log line only. Write it only at a true close-out, never mid-work.
