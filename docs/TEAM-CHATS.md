# Orexis · Lanes and chats

A **lane** (also called a session by Ioustinos) is the standing role and its work surface.
A **chat** is one conversation within that lane, with its own model, transcript and context.
Keep one active chat per lane, except a second chat (TEAM-PROCESS §1 «Parallel work in one lane»).
Prior chats remain available as history.

## Model defaults

During setup, approve one default per lane (agent/provider, model and effort). Record those choices
in the Team process lane table. Models, effort and agent are suggestions; Ioustinos decides per project
and task. A chat may override
the lane default for a named batch or task. A one-off override does not change the lane default. Use the actual model ID offered by that agent. Verify the selection
and required tools before assigning work.

For a Claude-only starting point, TM uses Opus at medium effort, QA uses Opus at high effort, and
dev/data uses Sonnet at medium effort. These are starting choices for approval. Compare Claude,
Codex and other available agents on representative work before changing defaults. Compare
verification quality, missed issues, rework and cost within each provider. Use the lowest-cost
option that meets the task's quality and tool requirements. Preserve senior judgment for TM and
independent deep review for QA. A risky plan still needs deep review regardless of the model.

**Orexis defaults (approved):** all lanes are Claude Code in Paradev at **default effort**; TM and QA
Opus 5.5; Dev App, Dev Engine and Data Sonnet 5.5; Dev Engine on Opus 5.5 for hard tickets; Dev
Caterplan picked when it starts. No Codex lane. The lanes table in TEAM-PROCESS holds the same; the exact
model id per chat is on its HANDOFF «Active routes» row.

Keep the chosen model through an active turn. Where the current agent supports switching models,
select the new model after the turn settles and before the next prompt. The chat keeps its context.
Avoid routine switching in a long chat. Claude documents a cold prompt cache after a model change.
Crossing agent/provider boundaries normally means a new chat. Use the approved batch close-out
below. Treat the UI's remembered model as a convenience and explicitly select the lane's agreed
default or a recorded override. Check the chosen provider's access before giving it project data.

## Start and route chats

**Permission mode: not chosen yet.** Ioustinos has not chosen it; the TM asks him once and records his answer
here before the next Claude chat is created (MODE below = this line; `new-chat.sh` refuses a Claude chat
without `--mode`, so none starts before then). Every Claude chat of the
project runs in this mode: each `sessions create` for a Claude chat (lane start, independent session,
`/fresh-chat`) passes `--mode MODE` with it. Codex chats take no `--mode` (their modes differ, and
the hold below does not apply to them). Why: a Claude chat created without `--mode` starts in
`bypassPermissions` (Paradev's default), so a fresh chat can drift away from its team's mode.
Claude modes: `default`, `acceptEdits`, `auto`, `plan`, `bypassPermissions`.

Keep the active routes in a small table in `HANDOFF.md`: lane, provider and model, host and lane
ID, current chat ID, and prior chat link when replaced. The TM owns this table. Every Orexis chat opens in the
`company-fooding` checkout (branch `dev`), Dev Caterplan included. Discover the lane in Paradev's workspace list, using its host and worktree.
Reuse an existing lane before creating one. One checkout can
serve several lanes, but preserve each lane's configured checkout and file ownership. Match exact
IDs and check whether an active chat already exists before opening another.

In Paradev use the existing lane and a new chat with an explicit initial prompt. **Every new chat (lane start,
independent session, `/fresh-chat` replacement) is created with one launcher, `references/new-chat.sh`**, never a plain
`paradev sessions create`:
1. The route row comes first. The TM writes (or checks) the lane's row in the HANDOFF «Active routes» table with its
   agent and one exact model (`Claude Opus 5.5`, `claude-sonnet-5-5`, `Codex gpt-6.2-astra`); a new chat's id cell reads
   `pending`. No model recorded: record it first (Ioustinos approves lane models); never create without one.
2. Write the brief to a file (quoted heredoc), then
   `sh REFS/new-chat.sh "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/HANDOFF.md" --route "<route name>" --prompt-file <brief file> --mode MODE`
   (REFS: `~/.claude/skills/dev-team-process/references`, from Codex `~/.agents/skills/dev-team-process/references`;
   `/fresh-chat` too: the route name is the one selector). It reads `--agent`, `--model` and the workspace from that one
   active row only (`route-model.sh`: the table under «## Active routes» up to the next heading of any level; archived,
   nested or other tables are never read), passes `--mode` to Claude chats only, and
   appends the model check to the brief. Refused (exit 2) = nothing was created: fix the row first.
3. Put the printed chat id into the row (replace `pending`).
4. **The model check:** the new chat runs `route-model.sh --verify-self` before any task work; it compares the model
   Paradev logged on its replies (and its model setting) with the row. Its report starts «model ok: …», «MODEL MISMATCH»
   or «MODEL NOT VERIFIED». On either of the last two the TM runs `route-model.sh --verify <workspace> <chat> <model id>`
   and either tells the chat to continue (exit 0) or closes it and asks Ioustinos; no work is assigned before that.
The brief names the role, points to its start files (the table in `AGENTS.md`), and says whether to
wait or take the named ticket. Pass the approved effort if the tool
supports it, otherwise check it in the picker before assigning work that depends on it. If chat
creation returns before the chat ID is ready, list that lane's chats and verify the result before
retrying. Use the host selector for a remote lane.

A second chat in a lane (TEAM-PROCESS §1 «Parallel work in one lane»), only on Ioustinos's yes: the
same lane workspace, a new chat with the lane's kickoff, title «Orexis · <Lane> 2», its own row in
the HANDOFF route table. The TM names on each ticket which chat takes it. When the queue is short
again, the second chat finishes its ticket and the TM removes its row.

**Sending to another chat:** `docs/team/COMMON.md` «Send» (the route lookup, `team-send.sh`, what «delivered»
means, the message fields, one message per item and one sender). Why the built-in cross-chat send is not used: a
Claude Code message between chats in different permission classes is held, and a Paradev chat cannot show the
approval, so it expires unread while the tool says `success: true` (Matchio, 5-6 Dec 2026). Why one message per
item: a busy session got 10 queued messages on one ticket in 13 minutes (Matchio, 6 Dec 2026). Verify that all
participating agents can reach the project tracker and the intended route. When a direct route is unavailable,
post to the ticket and name the lane or QA there; if that will not reach them, bring the blocker to the TM once.
Recheck a route after a chat change.

## Independent session

What it is and its rules: TEAM-PROCESS §1 «Independent session». Here only how the TM starts, routes
and ends one.
- **Start (only on Ioustinos's word).** Use an existing lane workspace or create one on this Mac.
  Never plain `paradev ws create`: by default it makes a cloud workspace when the account has them
  (no 127.0.0.1 preview, no local hooks) and a new worktree on its own branch. Never `--agent` either
  (it opens a raw terminal). Pick one:
  - shared checkout (default, like the other lanes):
    `paradev ws create --local --project PROJECT_ID --checkout local --name "Orexis · <Name>"`;
  - own branch: `paradev ws create --local --project PROJECT_ID --checkout worktree --branch NAME`.
    Its files, its page included, live in that worktree's root (Paradev opens files only inside the
    workspace); the TM reads the page there at the end, and its branch merges through the normal release.
  Then write its HANDOFF row first (see «Route» below: agent, model, workspace, chat `pending`) and create the chat with
  `sh REFS/new-chat.sh "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/HANDOFF.md" --route "<Name>" --prompt-file <brief file> --mode MODE`
  («Start and route chats» above: steps 1-4, the model check included). The brief: title «Orexis · <Name>»; «you are an independent session: Ioustinos talks to you
  directly»; the scope in his words; the files it works on; read at start `docs/team/COMMON.md`,
  `docs/team/TM.md` (the TM's standing rules: it follows them for its own work) and TEAM-PROCESS §1
  «Independent session», then its own HANDOFF row; its page `FOR-IOUSTINOS-<NAME>.md` (set it up with the
  `decisions-page` skill); QA's workspace and chat ID.
  Verify the chat in `paradev sessions list`, as for any lane.
- **Route.** Before the create, add one row to the HANDOFF «Active routes» table, its name exactly «<Name>» in the first
  column (the route lookup in `docs/team/COMMON.md` «Send» and `new-chat.sh` read only that column):
  `| <Name> | <agent, model> | <workspace ID> | pending | independent session; files: <files it works on> |`; after the
  create, replace `pending` with the printed chat ID. No message to QA: its verdict command routes by the ticket's
  `lane:` line from this table. Before you
  give a file to a lane, check the «files:» of these rows; a file the session works on waits or is agreed with it first.
- **Context.** It compacts in place like any chat. On its one reminder it asks him «Compact this chat now?» itself (it
  talks to him directly), with the button and on its own page, and on «Compact now» he types `/compact` there
  («Chats compact in place»). Only if he types `/fresh-chat` there: it sends the TM the new chat ID and the TM updates
  the HANDOFF row (no notice to QA; sends read the row).
- **End** (his word, or the work is closed). The session closes its own tickets and sends the TM a
  close-out note: what shipped (commits), what is still open. The TM logs it (PROJECT_LOG), moves open
  items from its page to `FOR-IOUSTINOS.md` (the session's archive file stays), removes the HANDOFF
  row (no notice to QA).

## Chats compact in place

**His word (2026-12-14, WOR-67):** no fresh chats. Every chat keeps its id and compacts in place: Claude at its
compaction point (about 342k with `autoCompactWindow` 375000 in `~/.claude/settings.json`), Codex at its own
(`~/.codex/config.toml`). The transcript is kept (Claude: `cleanupPeriodDays` 3650; Codex: the rollout file keeps the
lines before «compacted»).
- **The one reminder** (`context-watch.sh`, global, once per chat, also after a compaction): Claude at about 310k (31%)
  of 1M, as Paradev's meter shows it; Codex at 50% of its model's window. Nothing else raises the question: no
  self-check of the chat's own context, no ask at handoffs or at batch close, no ask on `BATCH CLOSED:`.
- **The question «Compact this chat now?»:** **Compact now** first, **Keep going** second. The TM asks him, in two places
  at once (his words: «both button and my page»): the native choice prompt, which names the chat (its route name), and
  one item per chat on `FOR-IOUSTINOS.md` (added or updated, never doubled; moved to `DECISIONS-ARCHIVE.md` once he
  answers). Never a browser page, an artifact or a web link. A lane or QA that gets the reminder sends the TM one line
  (its route name and the percentage) and keeps working.
- **Compact now:** he types `/compact` in that chat himself; it compacts in place. **Keep going:** nothing; the chat
  compacts by itself later. No chat sends `/compact` for him: `paradev sessions send` takes only a chat id and a bare
  command, and a queued command runs later, so nothing can make it reach the conversation he approved (QA, WOR-67,
  batch tm-1214-o; the tests are in the Workflow Manager `docs/HARNESS.md` §10).
- **Independent session, or a chat he talks to directly with no TM:** it asks him itself (native choice prompt and its
  own page); on «Compact now» he types `/compact` there.
- No fresh-chat ask, no replacement chat, no handoff for one, no rename to «ARC …». The `HANDOFF.md` routes stay.
  After a compaction, a chat rereads its role file and its open ticket before it goes on.
- The `fresh-chat` skill runs only when Ioustinos himself types `/fresh-chat`. Keep within the running-chat cap in the
  Workflow Manager `docs/team/context-credits.md`.
- **Figures in his meter's units:** any context figure a chat gives Ioustinos is the % of the model's full window, the
  number Paradev's meter shows (Claude: tokens used of 1M), never a % of the compaction point.

