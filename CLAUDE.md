# NurseCalc (Next.js starter)

A Next.js starter for NurseCalc. The working NurseCalc app (React + Vite, with tests)
is in ArConSe/For-Joash under `nursecalc/`; port logic from there, don't rewrite it.

- Run: `npm run dev`. Check: `npm run lint` and `npm run build`.
- Dose, unit, rate or formula logic needs tests before it is called done, and must match
  `NurseCalc_Formula_and_Drug_Reference.md` in For-Joash. Accuracy first.
- Joash is a nursing educator, not a developer: explain in plain words.

## Harness (how this setup improves)

Map and rules: `.claude/HARNESS.md`. Keep this file short: new procedures go in skills.

- **Memory:** before non-trivial work, check `.claude/LESSONS.md` "Facts" for the area.
  When something goes wrong or Joash corrects you, add one line under "Lessons" with the evidence.
- **Subagent:** for a question over many files with a short answer, use the `scout` subagent.
- **Hook:** `.claude/hooks/test-guard.mjs` is installed but off (this repo has no tests yet).
  To turn it on, see the top of that file.
- **Improve:** weekly or when lessons pile up, Joash runs `/harness-improve`.
  Check with `python3 scripts/check-harness.py` after changing any of these parts.
