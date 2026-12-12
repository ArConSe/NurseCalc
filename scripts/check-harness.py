#!/usr/bin/env python3
"""Check a repo's Claude setup against the Harness rules (see HARNESS.md).

Usage: python3 scripts/check-harness.py [repo_dir]   (default: current dir)
Exit 1 on any ERROR. WARNs are advice only. Reads files; changes nothing.
"""
import json
import re
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
errors, warns = [], []
SCRIPT_RX = re.compile(r"(?<![\w/.<-])((?:\.claude/)?(?:hooks|scripts)/[\w./-]+\.(?:py|sh|mjs|js))(?![\w])")


def frontmatter(path):
    text = path.read_text(encoding="utf-8", errors="replace")
    if not text.startswith("---"):
        return None, text
    end = text.find("\n---", 3)
    if end == -1:
        return None, text
    fm = {}
    for line in text[3:end].splitlines():
        m = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
        if m:
            fm[m.group(1)] = m.group(2).strip().strip('"').strip("'")
    return fm, text


def rel(p):
    return p.relative_to(root).as_posix()


def check_refs(path, text, base_dirs):
    for ref in sorted(set(SCRIPT_RX.findall(text))):
        if not any((b / ref).exists() for b in base_dirs):
            errors.append(f"{rel(path)}: names `{ref}`, which does not exist")


claude_md = root / "CLAUDE.md"
always_on = claude_md.read_text(encoding="utf-8") if claude_md.exists() else ""
if not claude_md.exists():
    errors.append("CLAUDE.md missing (system prompt)")
else:
    n = len(always_on.splitlines())
    if n > 200:
        warns.append(f"CLAUDE.md is {n} lines; always-on text is paid every run, move procedures into skills")
    check_refs(claude_md, always_on, [root])

settings = root / ".claude" / "settings.json"
if settings.exists():
    try:
        data = json.loads(settings.read_text(encoding="utf-8"))
        for event, groups in (data.get("hooks") or {}).items():
            for g in groups:
                for h in g.get("hooks", []):
                    cmd = " ".join([h.get("command", "")] + h.get("args", []))
                    cmd = cmd.replace("${CLAUDE_PROJECT_DIR}", ".").replace("$CLAUDE_PROJECT_DIR", ".").replace('"', "")
                    for ref in re.findall(r"\.claude/[\w./-]+", cmd):
                        if not (root / ref).exists():
                            errors.append(f".claude/settings.json hook {event}: `{ref}` does not exist")
    except json.JSONDecodeError as e:
        errors.append(f".claude/settings.json is not valid JSON: {e}")

for skill_md in sorted((root / ".claude" / "skills").glob("*/SKILL.md")):
    folder = skill_md.parent.name
    fm, text = frontmatter(skill_md)
    if fm is None:
        errors.append(f"{rel(skill_md)}: no frontmatter")
        continue
    if fm.get("name") != folder:
        errors.append(f"{rel(skill_md)}: name `{fm.get('name')}` must equal folder `{folder}`")
    if "description" not in fm:
        errors.append(f"{rel(skill_md)}: missing description")
    manual = fm.get("disable-model-invocation", "").lower() == "true"
    if not manual and f"`{folder}`" not in always_on and folder not in always_on:
        warns.append(f"skill `{folder}` has no trigger line in CLAUDE.md")
    check_refs(skill_md, text, [root, skill_md.parent])

for agent in sorted((root / ".claude" / "agents").glob("*.md")):
    fm, text = frontmatter(agent)
    if fm is None or not fm.get("name") or "description" not in fm:
        errors.append(f"{rel(agent)}: needs frontmatter with name and description")
    elif fm["name"] not in always_on:
        warns.append(f"subagent `{fm['name']}` is not mentioned in CLAUDE.md")
    check_refs(agent, text, [root])

for line in errors:
    print("ERROR", line)
for line in warns:
    print("WARN ", line)
print(f"{len(errors)} error(s), {len(warns)} warning(s)")
sys.exit(1 if errors else 0)
