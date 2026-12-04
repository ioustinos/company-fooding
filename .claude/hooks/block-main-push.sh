#!/bin/bash
# PreToolUse hook (matcher: Bash). Blocks every push to main, except ONE push of ONE approved commit.
# branch-param: v1
# Approval: the Task Manager writes the full commit sha to .claude/main-push-approved
# after Ioustinos says yes in the TM session to a tabled release report. With extra production branches
# the file may hold `<sha> <branch>`: then only a push to that branch passes. A file that holds only
# `<sha>` (today's format) opens `main` only.
# Production branches: `main` always. A project whose other branch also deploys straight to production
# names it as an argument of the hook command in settings.json, for example
# "$CLAUDE_PROJECT_DIR"/.claude/hooks/block-main-push.sh caterplan  (Orexis: main and caterplan). One
# approved sha allows one push, to the one branch the approval names. A branch name outside
# [A-Za-z0-9._-] in the arguments blocks EVERY git push (fail closed) until settings.json is fixed.
# The allowed command is exactly: git push origin <sha>:<approved branch>   (a literal sha, no quotes, no variable,
# nothing before or after it, no second command, no second refspec, no force).
# The approval is used up on the first allowed push.
# The approval file is found next to this hook (../main-push-approved), not via CLAUDE_PROJECT_DIR:
# that variable points at the folder the session opened, which may be the repo's parent.
# The hook reads the command TEXT. Quotes and backslashes are removed before matching, so "dev:main",
# 'dev:main' and dev:"main" are caught like dev:main. It cannot see through a variable or command
# substitution (git push origin "$B" with B=main): write refspecs literally.
# `git push --all` and `--mirror` push main without naming it: always blocked.
# Git adds refs/ in front of a short destination, so heads/main and refs/heads/main both reach main: all are caught.
# Not seen: pushes steered by git config (remote.origin.push, push.default=upstream on a branch that tracks
# main) and a push inside a script. Projects deny `git config *push*` in settings.json.
# Without python3 on PATH a bash check runs: a bad branch name or a push that names a production branch -> exit 2.
# On an error in the hook itself (input not JSON, command not text): if the raw text holds a push and
# main, exit 2 (blocked); otherwise exit 0.
# Side effect to know: ANY Bash command whose text contains a git push naming main is checked,
# including a test script typed inline. Test the hook from a file (see test-hook.sh).
approval="$(cd "$(dirname "$0")/.." && pwd)/main-push-approved"
# No python3 on PATH: the check below cannot run. Block when the text holds push and main (bash only).
prod="main"; badname=0
for b in "$@"; do
  [[ "$b" =~ ^[A-Za-z0-9._-]+$ ]] || badname=1
  prod="$prod|${b//./\\.}"
done
if ! command -v python3 >/dev/null 2>&1; then
  IFS= read -r -d '' raw
  if [[ "$raw" =~ (^|[^A-Za-z0-9_-])push([^A-Za-z0-9_-]|$) ]]; then
    if [ "$badname" = 1 ]; then
      echo "Blocked: the production branch list in settings.json holds a bad name; fix it." >&2
      exit 2
    fi
    if [[ "$raw" =~ (^|[^A-Za-z0-9_-])($prod)([^A-Za-z0-9_-]|$) ]]; then
      echo "Blocked: python3 is missing, so the hook cannot check this push to a production branch. Install python3 or ask the Task Manager." >&2
      exit 2
    fi
  fi
  exit 0
fi
python3 -I -c '
import json, re, sys, os
raw = sys.stdin.read()
BRANCHES = ["main"] + [b for b in sys.argv[2:] if b != "main"]
BAD = [b for b in BRANCHES if not re.fullmatch(r"[A-Za-z0-9._-]+", b)]
ALT = "(?:" + "|".join(re.escape(b) for b in BRANCHES) + ")"
NAMES_MAIN = r"(^|[\s:+=])(refs/)?(heads/)?" + ALT + r"(\s|$|;|&|\||\)|<|>)"
def check():
    cmd = json.loads(raw).get("tool_input", {}).get("command", "")
    if not isinstance(cmd, str):
        raise ValueError("command is not text")
    flat = re.sub(r"[\"\x27\\\\]", "", cmd)
    if not re.search(r"git(\s+-\S+(\s+[^-\s]\S*)?)*\s+push\b", flat):
        return 0
    if BAD:
        print("Blocked: the production branch list in settings.json holds a bad name; fix it.", file=sys.stderr)
        return 2
    if re.search(r"(^|\s)--(all|mirror)\b", flat):
        print("Blocked: git push --all and --mirror push main without naming it. Push one named branch.", file=sys.stderr)
        return 2
    if not re.search(NAMES_MAIN, flat):
        return 0
    approval = sys.argv[1]
    try:
        parts = open(approval).read().split()
        sha = parts[0] if parts else ""
        abranch = parts[1] if len(parts) > 1 else "main"
        if len(parts) > 2 or abranch not in BRANCHES:
            sha = ""
    except OSError:
        print("Blocked: no approval for a push to a production branch. Ask the Task Manager; Ioustinos approves releases there.", file=sys.stderr)
        return 2
    m = re.fullmatch(r"\s*git\s+push\s+origin\s+([0-9a-f]{7,40}):(?:(?:refs/)?heads/)?" + re.escape(abranch) + r"\s*", flat)
    if m and sha and sha.startswith(m.group(1)):
        try:
            os.remove(approval)
        except OSError:
            pass
        return 0
    print("Blocked: the approved commit is %s. The only allowed push is exactly: git push origin %s:%s (nothing before or after it, no quotes, no force)." % (sha[:7] or "none", sha[:7] or "<sha>", abranch), file=sys.stderr)
    return 2
try:
    code = check()
except Exception:
    flat = re.sub(r"[\"\x27\\\\]", "", raw)
    names = "|".join(re.escape(b) for b in ["main"] + sys.argv[2:])
    code = 2 if (re.search(r"\bpush\b", flat) and re.search(r"(^|[^A-Za-z0-9_-])(" + names + r")\b", flat)) else 0
sys.exit(code)' "$approval" "$@"
