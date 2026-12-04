#!/bin/bash
# PostToolUse hook (Claude Code; Codex only if it loads a project hook, see the dev-team-process
# SKILL): reminds a dev agent to reuse before it keeps a NEW function, component or SQL function.
# Install as <repo>/.claude/hooks/reuse-watch.sh, matcher "Write|Edit|MultiEdit".
# Never blocks, always exit 0, silent unless the edit adds a new definition.
# Reminds once per name per file per chat (state keyed by session_id): the same name copied
# into another file reminds again, as that is the copy case.
# One message lists every new name in every file of the edit (a Codex patch over several files).
# New = in the new text and not in the old text (Edit: old_string; Write: the file at git HEAD;
# Codex apply_patch: the + and - lines). Counted forms:
#   JS/TS  function X / export (default) function X / async function X
#          const|let X = (...) => / = function / = async   (functions only)
#          const X = memo( / forwardRef( / lazy( / styled.  where X is PascalCase (a component)
#          class X.  Not data constants (const UserSchema = z.object(...)).
#   Python def X / class X  (not dunders such as __init__)
#   SQL    create [or replace] function X  (not when X is already defined in a .sql file at HEAD:
#          that is an update of the same function, not a new one)
# Files: .js .jsx .ts .tsx .mjs .cjs .py .sql. Skipped: tests, node_modules, dist, build, and fixed
# framework names (GET, POST, PUT, PATCH, DELETE, loader, action, handler, default).
# Blind spots: files written through Bash (sed, cat >, scripts) and NotebookEdit are not seen.
# A Write bigger than about 1 MB is silent (the payload goes through the environment, which has a
# size limit); the hook still exits 0.
# Env: REUSE_WATCH_STATE_DIR (default ~/.claude/state/reuse-watch).

INPUT="$(cat)"
export INPUT
export STATE_DIR="${REUSE_WATCH_STATE_DIR:-${HOME}/.claude/state/reuse-watch}"
python3 -I - <<'PY' 2>/dev/null
import json, os, re, subprocess, sys, hashlib

def out(found):
    shown = "; ".join(", ".join("`" + n + "`" for n in names) + " in " + f for f, names in found)
    msg = ("reuse-watch: you added " + shown + ". Before you keep it: search_graph by name AND by job, "
           "then docs/REUSE-MAP.md. A close piece exists: add a parameter to it, no copy "
           "(Matchio: 9 player-search functions became one with 4 parameters). New is right: build it reusable "
           "and name it in your Reuse line (graph hits, what you reused, what is new and why); QA adds the map row.")
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": msg}}))

EXT = (".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".py", ".sql")
SKIP = re.compile(r"(^|/)(node_modules|dist|build|__tests__)(/|$)|\.(test|spec)\.[a-z]+$")
JS = [
    re.compile(r"^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)", re.M),
    re.compile(r"^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*(?:async\s+)?(?:function\b|\([^)\n]*\)\s*(?::[^=\n]+)?=>|[A-Za-z_$][\w$]*\s*=>)", re.M),
    re.compile(r"^\s*(?:export\s+)?(?:const|let)\s+([A-Z][a-z][A-Za-z0-9]*)\s*(?::[^=\n]+)?=\s*(?:React\.)?(?:memo|forwardRef|lazy)\s*\(|^\s*(?:export\s+)?(?:const|let)\s+([A-Z][a-z][A-Za-z0-9]*)\s*(?::[^=\n]+)?=\s*styled[.(]", re.M),
    re.compile(r"^\s*(?:export\s+)?(?:default\s+)?(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)", re.M),
]
PYR = [re.compile(r"^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)", re.M), re.compile(r"^\s*class\s+([A-Za-z_]\w*)", re.M)]
FIXED = {"GET", "POST", "PUT", "PATCH", "DELETE", "loader", "action", "handler", "default"}
SQL = [re.compile(r"create\s+(?:or\s+replace\s+)?function\s+(?:[\w\"]+\.)?\"?([A-Za-z_]\w*)", re.I)]

def defs(path, text):
    if not text:
        return []
    pats = SQL if path.endswith(".sql") else PYR if path.endswith(".py") else JS
    seen = []
    for p in pats:
        for m in p.finditer(text):
            n = next((g for g in m.groups() if g), "")
            if not n or n in FIXED or (n.startswith("__") and n.endswith("__")):
                continue
            if n not in seen:
                seen.append(n)
    return seen

def git(args, cwd):
    try:
        return subprocess.run(["git"] + args, cwd=cwd, capture_output=True, text=True, timeout=5).stdout
    except Exception:
        return ""

def head_text(path):
    d = os.path.dirname(path) or "."
    root = git(["rev-parse", "--show-toplevel"], d).strip()
    if not root:
        return "", ""
    rel = os.path.relpath(os.path.realpath(path), os.path.realpath(root))
    return git(["show", "HEAD:" + rel], root), root

def sql_known(name, root):
    if not root:
        return False
    pat = r"function[[:space:]]+([a-z_]+\.)?\"?" + name + r"([^a-z0-9_]|$)"
    hits = git(["grep", "-l", "-i", "-E", pat, "HEAD", "--", "*.sql"], root)
    return bool(hits.strip())

try:
    d = json.loads(os.environ.get("INPUT") or "{}")
    tool = str(d.get("tool_name") or "")
    ti = d.get("tool_input") or {}
    if isinstance(ti, str):
        ti = {"input": ti}
    sid = str(d.get("session_id") or d.get("sessionId") or "unknown")
    cwd = d.get("cwd") or os.getcwd()
    pairs = []  # (path, old_text, new_text)
    if tool in ("Edit", "MultiEdit", "Write"):
        path = ti.get("file_path") or ""
        if path and not os.path.isabs(path):
            path = os.path.join(cwd, path)
        if tool == "Edit":
            pairs.append((path, ti.get("old_string") or "", ti.get("new_string") or ""))
        elif tool == "MultiEdit":
            for e in ti.get("edits") or []:
                pairs.append((path, e.get("old_string") or "", e.get("new_string") or ""))
        else:
            pairs.append((path, None, ti.get("content") or ""))
    elif tool == "apply_patch" or "*** Begin Patch" in json.dumps(ti):
        patch = ti.get("input") or ti.get("patch") or ti.get("command") or ""
        if isinstance(patch, list):
            patch = "\n".join(str(x) for x in patch)
        cur = None; old = []; new = []
        for line in str(patch).splitlines():
            m = re.match(r"\*\*\* (?:Add|Update) File: (.+)", line)
            if m or line.startswith("*** End Patch") or line.startswith("*** Delete File:"):
                if cur:
                    pairs.append((cur, "\n".join(old), "\n".join(new)))
                cur = m.group(1).strip() if m else None; old = []; new = []
                if cur and not os.path.isabs(cur):
                    cur = os.path.join(cwd, cur)
                continue
            if cur and line.startswith("+"):
                new.append(line[1:])
            elif cur and line.startswith("-"):
                old.append(line[1:])
        if cur:
            pairs.append((cur, "\n".join(old), "\n".join(new)))
    else:
        sys.exit(0)

    state_dir = os.environ["STATE_DIR"]
    os.makedirs(state_dir, exist_ok=True)
    state = os.path.join(state_dir, hashlib.sha1(sid.encode()).hexdigest()[:16])
    try:
        done = set(open(state).read().splitlines())
    except Exception:
        done = set()

    found = []  # (file name, [new names])
    for path, old, new in pairs:
        if not path.endswith(EXT) or SKIP.search(path):
            continue
        key = os.path.realpath(path)
        root = ""
        if old is None:
            old, root = head_text(path)
        fresh = [n for n in defs(path, new) if n not in defs(path, old) and key + "::" + n not in done]
        if path.endswith(".sql") and fresh:
            if not root:
                root = git(["rev-parse", "--show-toplevel"], os.path.dirname(path) or ".").strip()
            fresh = [n for n in fresh if not sql_known(n, root)]
        if fresh:
            done.update(key + "::" + n for n in fresh)
            shown = os.path.relpath(key, os.path.realpath(cwd))
            if shown.startswith(".."):
                shown = os.path.basename(path)
            names = next((x for f, x in found if f == shown), None)
            if names is None:
                found.append((shown, list(fresh)))
            else:
                names.extend(n for n in fresh if n not in names)
    if found:
        with open(state, "w") as f:
            f.write("\n".join(sorted(done)))
        out(found)
except SystemExit:
    raise
except Exception:
    pass
PY
exit 0
