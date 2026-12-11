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
Caterplan picked when it starts. No Codex lane. The lanes table in TEAM-PROCESS holds the same.

Keep the chosen model through an active turn. Where the current agent supports switching models,
select the new model after the turn settles and before the next prompt. The chat keeps its context.
Avoid routine switching in a long chat. Claude documents a cold prompt cache after a model change.
Crossing agent/provider boundaries normally means a new chat. Use the approved batch close-out
below. Treat the UI's remembered model as a convenience and explicitly select the lane's agreed
default or a recorded override. Check the chosen provider's access before giving it project data.

## Start and route chats

Keep the active routes in a small table in `HANDOFF.md`: lane, provider and model, host and lane
ID, current chat ID, and prior chat link when replaced. The TM owns this table. Discover the lane in Paradev's workspace list, using its host and worktree.
Reuse an existing lane before creating one. One checkout can
serve several lanes, but preserve each lane's configured checkout and file ownership. Match exact
IDs and check whether an active chat already exists before opening another.

In Paradev use the existing lane and a new chat with an explicit initial prompt. For a local lane:
`paradev sessions create --local --workspace LANE_ID --agent AGENT --model MODEL --prompt BRIEF`.
The brief names the role, points to its kickoff file, the project process, the map and the durable
state, and says whether to wait or take the named ticket. Pass the approved effort if the tool
supports it, otherwise check it in the picker before assigning work that depends on it. If chat
creation returns before the chat ID is ready, list that lane's chats and verify the result before
retrying. Use the host selector for a remote lane.

A second chat in a lane (TEAM-PROCESS §1 «Parallel work in one lane»), only on Ioustinos's yes: the
same lane workspace, a new chat with the lane's kickoff, title «Orexis · <Lane> 2», its own row in
the HANDOFF route table. The TM names on each ticket which chat takes it. When the queue is short
again, the second chat finishes its ticket and the TM removes its row.

Send direct messages to a confirmed active chat with
`paradev sessions send --local --workspace TARGET_LANE_ID --session TARGET_CHAT_ID --prompt MESSAGE`.
For a team using Claude Desktop's linked chats, use the matching native launch and send tools.
Verify that all participating agents can reach the project tracker and intended route. When a
direct route is unavailable, post to the ticket and assign or mention QA or the dev lane there. If
that will not reach them, bring the delivery blocker to TM once. A queued send is still pending.
Keep evidence and details on the ticket. Messages carry the ticket and title, checkpoint, commit or
plan reference, QA tier, and the next requested action. Recheck the route after a chat change.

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
  Then `paradev sessions create --local --workspace LANE_ID --agent AGENT --model MODEL --prompt BRIEF`.
  The brief: title «Orexis · <Name>»; «you are an independent session: Ioustinos talks to you
  directly»; the scope in his words; the files it works on; read the project instructions,
  TEAM-PROCESS (§1 «Independent session»), this file, the reuse map and HANDOFF; its page
  `FOR-IOUSTINOS-<NAME>.md` (set it up with the `decisions-page` skill); QA's workspace and chat ID.
  Verify the chat in `paradev sessions list`, as for any lane.
- **Route.** Add one line to HANDOFF under the routes table:
  «independent session · <name> · <workspace ID> · <chat ID> · files it works on». Send QA one
  message: the session's name and route, and that its verdicts go to it, not to the TM. Before you
  give a file to a lane, check these lines; a file the session works on waits or is agreed with it first.
- **Fresh chat.** It runs `/fresh-chat` like any lane and sends the TM the new chat ID; the TM updates
  the HANDOFF line and tells QA.
- **End** (his word, or the work is closed). The session closes its own tickets and sends the TM a
  close-out note: what shipped (commits), what is still open. The TM logs it (PROJECT_LOG), moves open
  items from its page to `FOR-IOUSTINOS.md` (the session's archive file stays), removes the HANDOFF
  line and tells QA the route is gone.

## Close a batch and ask for a new chat

**When (his rules, points 101 and 102):** a chat asks for a fresh chat only in two cases: (a) the hook's one reminder arrives (Claude: at about 310k (31%) of 1M, as Paradev's meter shows it, shortly before Claude compacts at about 342k; Codex: 50% of its model's window); (b) Ioustinos types `/fresh-chat` or asks for one. Nothing else starts it: no self-check of the chat's own context, no ask at handoffs or at batch close, no 60-90 steps, no ask on `BATCH CLOSED:`. `context-watch.sh` sends the one reminder in Claude Code, once per chat. Codex chats get no reminder in Paradev (Codex hooks do not run there) and compact natively at 50% of their model's window, so a Codex chat asks only on his word.


When the reminder arrives or he asks, the lane writes the handoff. At a verified close-out, or at a safe checkpoint if the batch cannot finish, record the ticket, branch and working folder, completed checks, pending reviews and approvals, and the next action. Prepare the exact first prompt for the replacement with the role kickoff and links to this state. Preserve open work and its owner.

The TM presents one decision titled “Start a fresh [lane] chat?” with the reason and prepared handoff. Ask in two places at once (his words: «both button and my page»): the native choice prompt inside the Paradev chat (the tool per agent is named in TEAM-PROCESS section 3, «Ask with a button»): one question, **Yes** first and **Keep this chat** second, so he approves with one click; and one item on `FOR-IOUSTINOS.md` with the reason and the handoff. Add or update that one item per lane, never a second one (the reminder comes once per chat, but he may also ask); move it to `DECISIONS-ARCHIVE.md` once he answers. Never use a browser page, an artifact or a web link for this decision. Wait for the submitted choice. Only if the chat has no choice prompt, accept the same answers as typed text in chat. The TM handles launch and routing without asking Ioustinos to compose, copy or paste anything. If he chooses to continue, keep the current route. On Yes, or when he types `/fresh-chat` at any time, run the `fresh-chat` skill: it writes the handoff, opens the replacement chat in the same lane and updates the routes.

After approval, use the same lane and its agreed default or approved override. Start with the
role's kickoff and a compact bootstrap pointing to project memory and the current state. Preserve
the old transcript and link it where supported. Verify the replacement chat's identity and tools,
then update the active route before assigning work. The old chat receives no new assignments.
Use a fresh chat for this workflow so the completed batch's history does not refill the new context.

Naming is automatic: `/fresh-chat` names the new chat, archives the outgoing one and any duplicate of the
lane name (format and steps: `skills/fresh-chat/SKILL.md` §5). Never ask Ioustinos to rename.
Leave workspace names stable. Verify the titles in `paradev sessions list`. If a rename fails, say
so in one line; do not drive the desktop UI or a browser for it.
The old chat's date is also written in the HANDOFF routes table, so the record stays correct either way.
