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
- **Fresh chat.** It runs `/fresh-chat` like any lane (the same launcher and model check) and sends the TM the new chat
  ID; the TM updates the HANDOFF row (no notice to QA; sends read the row).
- **End** (his word, or the work is closed). The session closes its own tickets and sends the TM a
  close-out note: what shipped (commits), what is still open. The TM logs it (PROJECT_LOG), moves open
  items from its page to `FOR-IOUSTINOS.md` (the session's archive file stays), removes the HANDOFF
  row (no notice to QA).

## Close a batch and ask for a new chat

**When (his rules, points 101 and 102):** a chat asks for a fresh chat only in two cases: (a) the hook's one reminder arrives (Claude: at about 310k (31%) of 1M, as Paradev's meter shows it, shortly before Claude compacts at about 342k; Codex: 50% of its model's window); (b) Ioustinos types `/fresh-chat` or asks for one. Nothing else starts it: no self-check of the chat's own context, no ask at handoffs or at batch close, no 60-90 steps, no ask on `BATCH CLOSED:`. `context-watch.sh` sends the one reminder in Claude Code, once per chat. **Figures in his meter's units:** any context figure a chat gives Ioustinos is the % of the model's full window, the number Paradev's meter shows (Claude: tokens used of 1M), never a % of the compaction point or «of the way» to it. Codex chats get no reminder in Paradev (Codex hooks do not run there) and compact natively at 50% of their model's window, so a Codex chat asks only on his word.

**QA and the TM
change chats only between batches:** never in the middle of one; their fresh chat waits until the batch verdict is sent
(a replaced chat forwards nothing).

When the reminder arrives or he asks, the lane writes the handoff. At a verified close-out, or at a safe checkpoint if the batch cannot finish, record the ticket, branch and working folder, completed checks, pending reviews and approvals, and the next action. Prepare the exact first prompt for the replacement with the role kickoff and links to this state. Preserve open work and its owner.

The TM presents one decision titled “Start a fresh [lane] chat?” with the reason and prepared handoff. Ask in two places at once (his words: «both button and my page»): the native choice prompt inside the Paradev chat (the tool per agent is named in `docs/team/TM.md` «Ask with a button»): one question, **Yes** first and **Keep this chat** second, so he approves with one click; and one item on `FOR-IOUSTINOS.md` with the reason and the handoff. Add or update that one item per lane, never a second one (the reminder comes once per chat, but he may also ask); move it to `DECISIONS-ARCHIVE.md` once he answers. Never use a browser page, an artifact or a web link for this decision. Wait for the submitted choice. Only if the chat has no choice prompt, accept the same answers as typed text in chat. The TM handles launch and routing without asking Ioustinos to compose, copy or paste anything. If he chooses to continue, keep the current route. On Yes, or when he types `/fresh-chat` at any time, run the `fresh-chat` skill: it writes the handoff, opens the replacement chat in the same lane and updates the routes.

After approval, use the same lane and its agreed default or approved override. Start with the
role's kickoff and a compact bootstrap pointing to project memory and the current state. Preserve
the old transcript and link it where supported. Verify the replacement chat's identity, tools and model check («Start and route chats» step 4),
then update the active route before assigning work. The old chat receives no new assignments; the new chat closes it
once its ARC title shows, and the archiving chat closes swept duplicates the same way, both with
`close-when-arc.sh` from the fresh-chat skill folder, in the background (`fresh-chat` §3-§5), so archived chats hold no memory.
Keep within the running-chat cap in the Workflow Manager `docs/team/context-credits.md`.
Use a fresh chat for this workflow so the completed batch's history does not refill the new context.

Naming is automatic: `/fresh-chat` names the new chat, archives the outgoing one and any duplicate of the
lane name (format and steps: `skills/fresh-chat/SKILL.md` §5). Never ask Ioustinos to rename.
Leave workspace names stable. Verify the titles in `paradev sessions list`. If a rename fails, say
so in one line; do not drive the desktop UI or a browser for it.
The old chat's date is also written in the HANDOFF routes table, so the record stays correct either way.
