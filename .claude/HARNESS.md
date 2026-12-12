# HARNESS — the eight parts around Claude, and how we improve them

Idea borrowed from Google Research's Harness² ("Recursive Agent Harnessing",
github.com/google-research/harness2, Apache-2.0). We do **not** install
Harness² (it benchmarks OpenCode/Codex on Vertex AI). We copy its structure:
the model stays the same, and the **harness** around it gets better task by task.

Priority stays: **1. accuracy, 2. efficiency, 3. token saving.**

## 1. The eight parts, mapped to Claude Code

| # | Harness² part | Where it lives in our repos | Cost |
|---|---|---|---|
| 1 | System prompt (role, procedure) | `CLAUDE.md` top sections | always on |
| 2 | Guardrails (standing rules) | `CLAUDE.md` "Guardrails" + `.claude/settings.json` `permissions.deny` | always on |
| 3 | Memory (durable facts) | `.claude/LESSONS.md` "Facts" section (read on demand) | on demand |
| 4 | Tool guidance | `CLAUDE.md` "Token Budget" / tool bullets | always on |
| 5 | Subagents | `.claude/agents/<name>.md` | own context, returns text |
| 6 | Skills | `.claude/skills/<name>/SKILL.md` | on demand |
| 7 | Scripts | `scripts/<name>.py` or `.sh` (skill helpers: `.claude/skills/<name>/scripts/`) | on demand |
| 8 | Plugins (act inside the tool loop) | hooks in `.claude/settings.json` → `.claude/hooks/` | registered, zero prompt cost |

## 2. Rules copied from Harness² (each one learned from a failure)

1. **Always-on prose is the expensive option.** Every word of `CLAUDE.md` is paid
   on every run. Prefer, in this order: a **skill** (anything with a trigger) →
   a **script** (a deterministic step Claude keeps hand-rolling) → a **subagent**
   (large input, small answer) → a **hook** (a rule that must not be skipped) →
   always-on text last. Adding always-on text? Cut something else.
2. **Every skill needs a trigger line** in `CLAUDE.md`:
   "When <situation>, use the `<name>` skill." Frontmatter needs `name:` equal to
   the folder name and a `description:`.
3. **Every script you name must exist** in the same change.
4. **A subagent is only worth it for one shape:** big input, small answer
   (read 12 files, return one table). Not when its output is as big as its input.
5. **A hook is the only way to enforce a rule Claude cannot skip.** Prose can be
   ignored; a hook cannot. Use it for: running the safety tests after a risky
   edit, trimming noisy output, adding a hint after an error that keeps recurring.
6. **Never change the deliverable's shape.** The harness changes HOW Claude works,
   never WHAT it delivers (column names, sections, file formats the task asked for).
7. **Write verified facts, not just procedures.** "In this repo, deploy runs only
   from `main`" beats "check how deploys work". Label facts, record only what was
   verified, and re-verify a fact copied from another repo.
8. **KEEP_BASE is a real answer.** A change the evidence doesn't support is a
   regression. No edit without a task that showed the need.

## 3. The improvement loop (Harness² "Propose → Probe → Compose", by hand)

Task level, after any task where something went wrong or took too long:
1. **Log** one line in `.claude/LESSONS.md` under "Lessons": date, what happened,
   evidence (test output, error, correction from Joash).
2. **Propose** the cheapest fix (rule 1 order). **Probe** it on the next real
   task. **Compose:** keep it if it helped, remove it if not (KEEP_BASE).

Harness level, weekly or when lessons pile up: run `/harness-improve`. It reads
the lessons, proposes edits by component, checks them with
`python3 scripts/check-harness.py`, and moves lessons that are now built in to
"Applied". Good parts that would help every repo go back into this brain and
`templates/harness/`; `sh scripts/install-harness.sh <repo>` copies them out.

## 4. What lives where (don't duplicate)

- `BRAIN.md` — inventory, decisions, process (the brain's own memory).
- `HARNESS.md` — this file: the component map and the improvement rules.
- `templates/harness/` — the copy-in kit for a new or existing repo.
- `task-observer` (manual) — deep skill review; `harness-improve` is the light,
  everyday loop. Use one per session, not both.
