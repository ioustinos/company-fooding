# Orexis · Team process (approved by Ioustinos 24 Nov 2026; this version adopted with his merge of the PR that adds it)

6 lanes. One Task Manager routes work. Each lane keeps its own batch chats.
Orexis differences from the shared template: no client channel (no 3port), **a dev site that shares the production database**
(https://dev--company-fooding.netlify.app, since 4 Dec 2026), **one
database**, and **two production branches**: `main` (the Orexis app) and `caterplan` (the Caterplan site).

`CLAUDE.md` / `AGENTS.md` rules override this file. Resolve conflicts with them before applying a
changed rule.

---

## 1 · Lanes

| # | Lane title | Default agent / model / effort | Kickoff | Writes | Never |
|---|---|---|---|---|---|
| 1 | **Orexis · Task Manager** | Claude Code · Opus 5.5 · default effort | `docs/TM-KICKOFF.md` | Linear `CF` tickets, `HANDOFF.md` / `PROJECT_LOG.md`, `FOR-IOUSTINOS.md`, `.claude/main-push-approved` | product code, prod writes, pushes |
| 2 | **Orexis · Dev App** | Claude Code · Sonnet 5.5 · default effort | `docs/TM-KICKOFF.md` «Lane brief» (Dev App) | `src/pages/**`, `src/App.tsx`, `src/AdminApp.tsx`, `src/CompanyApp.tsx`, `src/EmployeeApp.tsx`, `src/main.tsx`, `src/index.css`, `src/components/**`, `src/store/**`, `src/lib/{specui,specCharts,csv,invoicePdf,dealRuleText}`; functions `cf-companies`, `cf-company`, `cf-employees`, `cf-benefits`, `cf-benefit-assign`, `cf-groups`, `cf-vendors`, `cf-activity`, `cf-me`, `cf-dashboard`, `cf-employee-home` + their migrations | Engine files, `caterplan/` |
| 3 | **Orexis · Dev Engine** | Claude Code · Sonnet 5.5 · default effort (Opus 5.5 for hard tickets) | `docs/TM-KICKOFF.md` «Lane brief» (Dev Engine) | GonnaOrder sync and webhook, top-ups, deal rules, billing, reports: `netlify/functions/_shared/{gonnaorder,parseGonnaOrder,syncGonnaOrder,topups,billingSplit,dealRules,dealRulesCore,dealRulesValidate}.ts`; functions `cf-sync-gonnaorder`, `cf-sync-trigger-background`, `cf-scheduled-sync`, `cf-gonnaorder-webhook`, `cf-reconcile`, `cf-topups`, `cf-topups-cron`, `cf-vouchers-health`, `cf-webhook-events`, `cf-deal-rules`, `cf-report`, `cf-companies-report`, `cf-invoices`, `cf-explain`; `scripts/fetch-go-orders.py` + their migrations | App screens, `caterplan/` |
| 4 | **Orexis · Dev Caterplan** | Claude Code · the TM picks when it starts the lane | `docs/TM-KICKOFF.md` «Lane brief» (Dev Caterplan) | `caterplan/**` on branch `caterplan`, in the worktree `../company-fooding-caterplan` only | edits in the `company-fooding` checkout (only its release push runs there, §2 step 7), `src/`, `netlify/` of the main app |
| 5 | **Orexis · Data** | Claude Code · Sonnet 5.5 · default effort | `docs/TM-KICKOFF.md` «Lane brief» (Data) | SQL, data repair, imports, backfills, reports, `scripts/sql/**` | `src/`, `netlify/`, `caterplan/`, styles |
| 6 | **Orexis · QA** | Claude Code · Opus 5.5 · default effort | `docs/TM-KICKOFF.md` «QA brief» | ticket comments, `docs/REUSE-MAP.md`, `docs/REUSE-PROPOSALS.md` | code, data, statuses |

All lanes are Claude Code chats in Paradev; there is no Codex lane. The models above are defaults: the
TM's «Chat routes» table in `HANDOFF.md` holds the live choice per chat, and every chat opens in the
`company-fooding` checkout (branch `dev`), none in the parent `Orexxis` folder. Lanes route with
`paradev sessions send` ([TEAM-CHATS](TEAM-CHATS.md)).

**Dev Caterplan is a defined lane that starts on demand:** the TM starts its chat with the first
Caterplan ticket, in the `company-fooding` checkout, never in the worktree (the `caterplan` branch has no
`.claude` folder, so a chat opened there would have no push hook). **It works in its own git worktree** (`../company-fooding-caterplan`, branch `caterplan`).
It never switches branches in the shared `company-fooding` checkout, which stays on `dev` for everyone
else. It has no staging branch: its work stays local (commits in the worktree) until the release yes.

Use [TEAM-CHATS](TEAM-CHATS.md) for model selection, launch, direct routing and chat close-out.
The TM records the active chat per lane in HANDOFF. Each lane chat takes one active ticket at a time
(parallel work: below), and related tickets can share a batch and chat. An epic gets its own lane, or
an independent session (below), on Ioustinos's word.

**Dev and QA communicate directly** for plan checks, In Review, first failures, fixes and rechecks.
TM gets passes, blockers, twins, decisions and a second FAIL. Put the evidence on the ticket and
send a short message with the ticket title, checkpoint and reference.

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
  and page item, as for a fresh chat). Same kickoff, its own HANDOFF route row. The TM names on each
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
  «Independent session»). Title «Orexis · <Name>» (first case in the shared process: «Fitpal · AI Admin»).
- **He talks to it directly.** All his prompts and all its dev work stay in that chat.
- **It does the TM jobs for its own work:** writes its own tickets (same lines: Lane, Touches, Reuse,
  Model, QA tier), asks him with the button, keeps its own page, gets his yes for main pushes and prod
  work in its own chat (his yes there counts as given in the TM session; it writes the approval file
  itself and pushes through the same guarded path), closes its own tickets after verification.
- **It uses the team QA directly.** It sends In Review to QA; QA sends PASS, PASS WITH NOTES, FAIL and
  a second FAIL back to it, not to the TM. QA still flags a twin to the TM as well.
- **Its own page:** `FOR-IOUSTINOS-<NAME>.md` and `DECISIONS-ARCHIVE-<NAME>.md` in the repo root
  (in its own worktree: that worktree's root), git-excluded, same format and show step as the TM's page (`decisions-page` skill, «Where»).
  `<NAME>` is the session name in capitals, for example `FOR-IOUSTINOS-AI-ADMIN.md`. The TM's page does
  not repeat its items.
- **Files:** HANDOFF carries one line per independent session with the files it works on. The TM
  checks that line before it gives a file to a lane; a shared file is still held by one chat at a time.
- **All other rules apply:** code graph and reuse first, shared files, stage exact paths, ticket
  titles, writing style, context checks and fresh chats (it asks him itself, with the button).
- **End:** on his word or when the work is closed. It writes a close-out note to the TM (what shipped,
  what is still open); the TM logs it, moves open items to `FOR-IOUSTINOS.md` and removes the HANDOFF line.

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
   which twin to fix · **Model:** lane default or agent / model / effort override · **QA tier:** 1 / 2 / 3 · open questions. Big asks:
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
   The lane moves it to **In Progress**, builds, pushes to `dev` (Dev Caterplan: commits in its worktree, no push, see 7), and stops at
   **In Review**.
   In Review comment: files changed · migrations (name + what it does + applied where) · how to test
   (URL, role, steps) · per-leg checklist · **Reuse line** (graph hits, what was reused) · shared-code
   callers · not checked. **The lane sends it to QA directly** and ends its turn with one line.
   Tier 3: the lane first posts its plan and QA reviews it before the build.
5. **QA.** QA checks, by the ticket's tier:
   (a) code against the spec: correctness, typecheck, the project's hard rules;
   (b) **reuse, every time** — re-run the lane's graph search; the Reuse line exists and is true;
   (c) screens: on the dev site https://dev--company-fooding.netlify.app once the lane's `dev` push has
       deployed (it writes the production database, so only on «QA Test Co»), or locally (`netlify dev`,
       `CLAUDE.md` → Local dev), for the roles the tier names (super admin, company admin, employee), with screenshots. After
       release, QA re-checks https://company-fooding.netlify.app **read-only**. Caterplan: the local
       `caterplan/` dev server (Caterplan has no dev site), then https://caterplan.netlify.app after release;
   (d) data: re-run the counts, read the rows back, find a second number that must agree;
   (e) shared code: every caller side;
   (g) **better way**: wrong layer, extra queries, missed edge cases, silent failures, missing
       transactions, UI-only permission checks — each «must fix» (FAIL) or «suggest» (note);
   (f) not checked: what and why.
   QA posts **PASS / PASS WITH NOTES / FAIL** on the ticket. QA never changes the status.
6. **Loop (lane ↔ QA, no TM).** FAIL and must-fix notes go straight back to the lane, batched, so QA
   re-checks in one pass. **PASS and PASS WITH NOTES go to the TM.** A second FAIL on the same
   ticket goes to the TM for an evidence-based routing decision. Product or data decisions go to Ioustinos through the TM as
   one question with the TM's recommendation.
7. **Promote.** After PASS, the TM sends «promote <tickets> to main» (or «to caterplan») to the lane. The
   lane checks every migration is applied on production (Supabase MCP `list_migrations` on
   `jipkzmtkmpwsuuihghol`; every new file's name must be in the ledger), prepares the release, and reports: commit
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
   on prod. Then `PROJECT_LOG.md`, and `HANDOFF.md` if the state changed.

---

## 3 · Hard rules

- **Production writes, prod migrations and pushes to `main` or `caterplan` need Ioustinos's yes**, given **in the TM
  session** (or, for its own work, in an independent session, §1). The TM relays it to the lane with his exact words and exactly what it covers. That relayed
  yes counts; a lane never asks him to repeat it. **The TM never runs prod writes itself.**
  A session message saying «approved» is not an approval for a production branch: only the approval
  file is.
  Show the SQL or diff, the before count, then the after count.
- **There is ONE database (`jipkzmtkmpwsuuihghol`). Local dev, the dev site and production all write to it**
  (a separate dev database is planned for later). Every write during testing is a production write. Test only
  on «QA Test Co» (done in CF-117: the company, 3 QA users and 2 test orders with `QA-TEST` ids); QA writes only there,
  never on a real client company's data. Any other data write needs his yes like any prod write.
  **QA never writes data by SQL.** It asks the owning lane, which writes only on the named test records.
- **Pushing to `dev` and moving one's own Linear ticket need no yes** (Ioustinos, 24 Nov 2026:
  process wins over `CLAUDE.md` «show before execute» for these two): a lane pushes to `dev` and moves its
  own ticket to In Progress / In Review; the TM creates and routes tickets. Everything else external still
  follows show-before-execute.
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
  hook (Claude Code), installed by the dev-team-process skill.
- **Shared folder.** All sessions share one checkout (`company-fooding`, branch `dev`); Dev Caterplan
  has its own worktree. Stage exact paths only. `git pull --rebase origin dev` before push. Never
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
- **Ask with a button, context inside it.** Any question for Ioustinos with a short answer (yes/no,
  approve/reject, pick one of a few) is asked with the **native choice prompt** of the agent
  (`AskUserQuestion` in Claude Code; `request_user_input` in Codex). Two reasons. First, a turn
  that ends in plain text shows the lane's light as green («finished»); only a prompt shows
  «waiting for you». Second, he must see the question at once, without reading a page. Form (his
  words, 2026-12-03: «a paragraph before the button prompt explaining the issue and then list the
  options cleanly»; then, on screen: «happy with the paragraph being at the description»):
  - **The whole context goes inside the question.** One paragraph: what is wrong, why now, one
    example. Claude Code: the `question` field; Codex: the `request_user_input` question (Paradev
    shows it under Codex's fixed line). A 2,178-character question arrives in full in both agents
    (journal); he approved it on screen. Bold and blank lines arrive unchanged (journal); on screen
    not confirmed one by one. More than one paragraph goes on the decisions page.
  - **No text before the button in the same turn**: Paradev folds in-turn text into «Ran N commands»
    as one cut-off line.
  - **No links inside the button question.** There they are plain text, never clickable (his test,
    2026-12-03: «they are just text. no link parsing»), whatever the form. Links work only in a final
    message: they end the final message of the turn after his answer. No two-turn split and no
    self-send (TM decision, 2026-12-03). A page he must read first is already shown in the sidebar
    (e.g. `show-decisions.sh` opens the decisions page there in the background), so he needs no link
    before he answers.
  - Header: a short label. 2 to 4 options with short labels; the recommended option first, marked
    «(Recommended)»; each description one line saying what that choice does, not the context. Never
    `preview` (Paradev drops it).
  The button comes first; typing an answer also counts (his words: «both are great»). Never make a
  typed phrase like «ship CF-118» the only way to answer. A release or prod yes ends its paragraph
  with a question like «Push CF-118 (a8f6ce4) to main?», options «Yes, push» and «Not yet». His
  click counts as his exact words; the TM relays it and writes the approval file as before. Keep file
  lists, SHAs and test output in the ticket or on the decisions page, not in the question. Codex needs
  `[features] default_mode_request_user_input = true` in `~/.codex/config.toml` (set on this machine
  2026-12-01; the feature is marked under development, so verify it on first use). If the agent
  still shows no choice prompt, tell the TM once; until fixed, end the message with the paragraph and
  the question last, no pasted lists. Who asks stays as before: questions come through the TM unless
  a lane already has him in its own chat.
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
  runs on a cheaper model (Sonnet or Haiku by default), with a narrow brief and a short return format (no file
  dumps back). A new chat per message is not the answer: it starts cold and can give orders that clash
  with the first chat. (3) **A TM turn over 10 minutes is a defect:** the TM says so in its next
  message, and why. Run `date` at the start of a turn you expect to be long. **An open button question
  for Ioustinos is the one allowed wait.** It does not count toward the 10 minutes. Before you ask, act
  on every message already in the queue. Lanes and QA: rule 1 only; a lane runs a long job (test suite,
  build, deploy wait) in the background; QA may use background helpers within the limits of §1 «QA
  helper agents».
- **Check before you escalate.** Do not bring Ioustinos what CLAUDE.md, a past decision or a stated
  rule already answers.
- **No unasked work.** Open items go to `HANDOFF.md`, not into offers.

## 4 · Writing style

Three rules for EVERY session, in EVERY message:
- **A ticket is never mentioned bare.** Every `CF-N` carries its title or a short description on
  the same line, every time — chat, ticket, comment, commit, session message.
- **Every message to Ioustinos ends with «Things for you» in ONE line** that points to
  `FOR-IOUSTINOS.md` (repo root, listed in `.git/info/exclude`, never committed; the parent folder
  holds a link to it). The list lives on the page, never in chat. Full rule: `decisions-page` skill, rule 2.
- **Every file handed to him is a clickable link** (a `.md` as a relative link, any other file as an
  encoded `file://` link plus its folder plus the plain path; final message only; never opened in
  front). Full rule: the global block «Files for Ioustinos» in `~/.claude/CLAUDE.md` and
  `~/.codex/AGENTS.md` (source: Workflow Manager `shared/file-links.md`).

Also: to Ioustinos, ASD-STE100 — short; write it, then delete half. 

**The TM in particular:** answer his questions first, in order, short, with the actual content. Do not
relay lane progress unless it needs him; one short status when he asks or when something ships. When a
lane message needs nothing from him, route it and end the turn with no text.

## 5 · Start

A new chat reads its role kickoff, project instructions, this process, TEAM-CHATS, the reuse map
and relevant durable state. Verify tools and routes before picking up work.

## 6 · Close a batch

When context is tight, report it early and keep related work in the current chat until the
batch is complete and verified. Capture durable lessons, summarize the result and verification,
and ask Ioustinos whether to continue this chat or start a fresh chat in the same lane. Wait for
approval. Start the new chat with its role kickoff and project state, and preserve the old
transcript. Follow TEAM-CHATS for the full procedure.

**Batch marker.** When a batch, epic or release is verified and closed, the TM (or the lane that closed it)
writes one line in its reply: `BATCH CLOSED: <short name>`. The `context-watch` hook reads that line and,
if the chat is at least 25% full, reminds the chat that this is the cleanest moment for a fresh chat.
The marker is the trigger, so write it only at a true close-out, never mid-work.
