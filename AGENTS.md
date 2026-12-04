# Orexis (Company Fooding)

Read [CLAUDE.md](CLAUDE.md) in full before any work: it holds the project rules (show before execute,
`main` and `caterplan` are production, stage exact paths, deal rules live in the database, migrations)
and the infrastructure ids.
Then read the [team process](docs/TEAM-PROCESS.md). Find your role kickoff in the process table
(the TM: [docs/TM-KICKOFF.md](docs/TM-KICKOFF.md); lanes and QA: the briefs at its end, or the one the
TM sent you).
Read [chat routing](docs/TEAM-CHATS.md), [handoff and active routes](HANDOFF.md) and the
[reuse map](docs/REUSE-MAP.md).
Decisions for Ioustinos live in `FOR-IOUSTINOS.md` in the repo root (excluded in `.git/info/exclude`,
never committed; skill `decisions-page`).
The push guard (`.claude/hooks`, `.claude/settings.json`) runs in Claude Code only: a Codex chat keeps
the same rule in words: no push to `main` or `caterplan` without the TM's approval file naming the sha
(`<sha>` = `main`, `<sha> caterplan` = `caterplan`).
