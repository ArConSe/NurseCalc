---
name: harness-improve
description: Improve this repo's Claude setup (CLAUDE.md, rules, skills, subagents, scripts, hooks) from logged evidence in .claude/LESSONS.md, the Harness² way. Manual only, run with /harness-improve weekly or when lessons pile up.
disable-model-invocation: true
---

# Harness improve

Goal: make the setup around Claude better using evidence from real tasks, without
growing always-on text. Map and rules: `HARNESS.md` in ArConSe/Arconse-brain
(copied to `.claude/HARNESS.md` in other repos).

## Steps

1. Read `.claude/LESSONS.md`. Work only on entries under "Lessons" that have
   evidence (an error, a failed test, a correction from Joash). No evidence: skip it.
2. For each lesson, pick the **cheapest component that fixes it**, in this order:
   skill → script → subagent → hook → always-on `CLAUDE.md` text.
   - A recurring procedure with a clear trigger → skill (+ a trigger line in CLAUDE.md).
   - A deterministic step done by hand or done wrong → script.
   - Big input, small answer → subagent in `.claude/agents/`.
   - A rule that keeps being skipped → hook in `.claude/settings.json`.
   - A verified repo fact → "Facts" in `.claude/LESSONS.md`, labelled "in this repo".
3. If you add always-on text, cut the same amount elsewhere.
4. Never change the shape of what a task delivers. Change how Claude works only.
5. Run `python3 scripts/check-harness.py`.
   Fix every ERROR before finishing.
6. Move each lesson you built in from "Lessons" to "Applied" with the date and the
   file you changed. Leave a lesson where it is if you chose KEEP_BASE, and say why.
7. Reply with a short table: lesson → component → file, and anything left open.
   Changes go on a branch and a pull request; never merge without Joash's yes.

If a change would help every repo, say so: it belongs in Arconse-brain's
`templates/harness/` too.
