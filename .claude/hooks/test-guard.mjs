#!/usr/bin/env node
// Harness part 8 (plugin): a PostToolUse hook that runs a repo's safety tests
// right after Claude edits a protected file, so the "always run the tests" rule
// cannot be skipped. It only runs tests; it never installs or changes anything.
//
// Config: .claude/hooks/test-guard.json
//   { "watch": ["app/src/lib/", "app/src/data/"],   // path prefixes, repo-relative
//     "cwd": "app",                                   // where to run the command
//     "command": "npx vitest run",                    // the test command
//     "needs": "node_modules",                        // skip (with a reminder) if missing in cwd
//     "needs_cmd": "python -c \"import pytest\"" }   // or: skip if this check command fails
//
// Wire it in .claude/settings.json:
//   "hooks": { "PostToolUse": [ { "matcher": "Edit|Write|MultiEdit",
//     "hooks": [ { "type": "command", "timeout": 180, "command": "node",
//       "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/test-guard.mjs"] } ] } ] }
// (Exec form: no shell, so it works on Windows with or without Git Bash.)
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, relative, resolve } from "node:path";

const root = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
let input = {};
try { input = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { process.exit(0); }

let cfg;
try { cfg = JSON.parse(readFileSync(join(root, ".claude/hooks/test-guard.json"), "utf8")); }
catch { process.exit(0); } // no config: hook is off

const file = input?.tool_input?.file_path;
if (!file) process.exit(0);
const relPath = relative(root, resolve(root, file)).split("\\").join("/");
if (!cfg.watch.some((p) => relPath.startsWith(p))) process.exit(0);

const say = (text) => process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text },
}));

const cwd = join(root, cfg.cwd || ".");
if (cfg.needs && !existsSync(join(cwd, cfg.needs))) {
  say(`test-guard: ${relPath} is protected, but ${cfg.needs} is missing in ${cfg.cwd || "."}, so the tests did not run. Run \`${cfg.command}\` there before calling this done.`);
  process.exit(0);
}

if (cfg.needs_cmd) {
  const ok = spawnSync(cfg.needs_cmd, { cwd, shell: true, encoding: "utf8", timeout: 30000 });
  if (ok.status !== 0) {
    say(`test-guard: ${relPath} is protected, but the test tools are not installed (\`${cfg.needs_cmd}\` failed), so the tests did not run. Run \`${cfg.command}\` before calling this done.`);
    process.exit(0);
  }
}

const run = spawnSync(cfg.command, { cwd, shell: true, encoding: "utf8", timeout: 170000 });
const out = `${run.stdout || ""}${run.stderr || ""}`.trim().split("\n").slice(-25).join("\n");
if (run.status === 0) {
  say(`test-guard: \`${cfg.command}\` passed after editing ${relPath}. No need to re-run it for this edit.`);
  process.exit(0);
}
process.stderr.write(`test-guard: \`${cfg.command}\` FAILED after editing ${relPath}. Fix before continuing.\n${out}\n`);
process.exit(2); // exit 2 feeds stderr back to Claude
