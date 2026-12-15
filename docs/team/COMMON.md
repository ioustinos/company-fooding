# Orexis · Rules for every team chat

Every team chat (TM, lanes, QA) reads this at start, then its role file. The full text of a rule named
«TEAM-PROCESS §3 …» is in `docs/TEAM-PROCESS.md`; read it only when the short form here is not enough.

## Send
- **Route:** the exact recipient name from the ticket (the lane, the `qa:` line, or a session's own row):
  `awk -F' \\| ' -v r="<name>" '/^## /{s=($0 ~ /^## (Active r|R)outes/)} s && $1 == "| " r {print}' "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/HANDOFF.md"`.
  (The main checkout's HANDOFF, also from a ticket worktree: the TM changes the routes there only.) One row: send. No row or two rows: do not guess; post on the ticket and tell the TM once.
- **Send:** write the message to a file with a quoted heredoc (`<<'EOF'`), then
  `bash ~/.claude/skills/dev-team-process/references/team-send.sh <workspace> <chat> <file>` (Codex: `~/.agents/skills/…`).
  Delivered = it printed `delivered` or `route moved` (then update the route). `NOT delivered` = use the ticket.
  Never the built-in send to another chat (it can be held and expire unread). A notice «held by …» or
  «expired …» means not delivered: send again with the helper and say it is a resend.
- **Fields:** `<from> → <to> · <ticket and its title> · <step> · <verdict or ask> · <where the detail is> · <next action>`.
  Details stay on the ticket.
- **One message per item, one sender.** An item is one step of a ticket (build or fix, batch, verdict); the
  chat that owns the step sends it once. `queued: yes` = send nothing more on that item until that chat
  answers or the next step starts; put updates on the ticket. No notices («pushed», «dev moved», «re-merged»): a
  chat reads git. A replaced chat («ARC …») forwards nothing: `team-send.sh` refuses it; read the route again and
  send once to the new chat.

## Turns
- A turn never waits: no `sleep`, no polling. Start long work (test suite, build, deploy wait) in the background
  and act on the notification (TEAM-PROCESS §3 «Turns stay short»). Use a helper agent only when it keeps a lot
  of text out of your context.
- A multi-step test is a script in the scratchpad run as `bash <file>`; folders come from `mktemp -d`; no `rm` in
  a compound one-liner (TEAM-PROCESS §3 «No approval prompts from lane commands»).
- Only a short query call (answers in seconds) runs with a hard end: `hard-end.sh <seconds> <command…>`, the limit
  well above its normal time; never a build, test, deploy, migration or data job. Netlify API by MCP or
  `curl --max-time`, not bare `netlify api`. EAGAIN = stop, tell the TM (TEAM-PROCESS §3 «A command ends by itself»).

## Safety
- Secrets stay out of tool output: no secret as an argument or in a URL, no `ps` with arguments or environment,
  no environment dump, no `cat` of an env file; never report a key's length, prefix or format. It shows anyway:
  tell the TM at once (TEAM-PROCESS §3 «Secrets stay out of tool output»).
- Never take focus from Ioustinos: no `open`, panes only with `--background`, a headless test browser, close what
  you open; a helper inherits this (say so in its prompt); focus only after he types the grant word in that chat,
  never sent (TEAM-PROCESS §3 «Never take focus»).
- Every ticket is mentioned with its title.
- **His word first:** any change to how agents run or talk (models, effort, hooks, messages, routing, chat starts,
  helpers) goes to Ioustinos first, through the TM, with its cost (tokens or turns, measured or estimated, and
  labeled which). Nothing is built before his yes.
- **The model:** a chat's model is the one on its HANDOFF route row. A new chat never picks its own model and the TM
  never changes a lane's model; only his word does. Helpers run on the chat's own model.
- **Written rules (his, A14):** no client or production data to the tracker, Slack or any outside tool; no
  production deploy, production migration or destructive delete without his word, relayed by the TM.
- **Show before execute (his Orexis rule):** before any write to Linear, Supabase, GitHub, Netlify, GonnaOrder,
  Slack or another outside system, write out exactly what you will do and wait for his yes (relayed by the TM);
  approval is per action. Exceptions: a lane pushes `dev` after QA's batch PASS and moves its own ticket to In
  Progress / In Review; the TM creates and routes tickets and pushes its own record files.
- **The repo is public** (`ioustinos/company-fooding`): no customer data, no secrets, no deal figures beyond what
  is already committed.
- **Tracker status moves only:** a ticket's tracker status changes at In Progress, In Review, the batch verdict (one
  comment) and Done. No per-step comments.

## Context
No fresh chats (his word, WOR-67): every chat keeps its id and compacts in place; the transcript is kept. Never ask
for a fresh chat, never start a replacement chat, never rename a chat to «ARC …». The hook's one reminder (Claude:
about 310k (31%) of 1M; Codex: 50% of its window) brings the question «Compact this chat now?»: a lane
or QA sends the TM one line (route name, percentage) and keeps working; the TM asks him; on «Compact now» he types
`/compact` in that chat himself. No chat sends `/compact` for him (TEAM-CHATS «Chats compact in place»). The `fresh-chat` skill runs only when Ioustinos himself types
`/fresh-chat`.

Write short, plain sentences; the answer first.
