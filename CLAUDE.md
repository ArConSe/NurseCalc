# NurseCalc

Vite + React medication calculator for nursing students and nurses (Philippine context).
Moved here from `ArConSe/For-Joash/nursecalc/`; that folder's git history stays in For-Joash.

## Where to go

| For | Open |
|---|---|
| Current state and next step | [HANDOFF.md](HANDOFF.md) |
| Which skill or tool to use | [SKILLS.md](SKILLS.md) |
| Formulas and drug figures to check against | [Formula and Drug Reference](NurseCalc_Formula_and_Drug_Reference.md) |
| All the math | [calc-engine.js](src/lib/calc-engine.js); input checks in [validation.js](src/lib/validation.js), rounding in [format.js](src/lib/format.js) |
| Drug data and nursing cards | [drug-presets.json](src/data/drug-presets.json), [drug-guide.json](src/data/drug-guide.json) |
| Original design and roadmap | [BUILD.md](BUILD.md) |

## Accuracy is non-negotiable

- Any change to dose, unit, rate or formula logic (`src/lib`, `src/data`, `src/catalog.js`)
  needs a test in `tests/` and a passing `npx vitest run` before it is called done.
- Cross-check formulas against `NurseCalc_Formula_and_Drug_Reference.md`.
- UI/copy-only edits: no test needed.

## Run and deploy

- Local: `npm install`, then `npm run dev` (or double-click `start.bat` / `update.bat` on Windows).
- Every push to `main` builds, tests and deploys to GitHub Pages (`.github/workflows/deploy.yml`).
