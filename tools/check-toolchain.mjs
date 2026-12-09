// Toolchain guard: runs as the root `preinstall` script so a machine with the
// wrong Node or the wrong package manager fails in one second, with an
// actionable message, instead of producing a broken node_modules that only
// falls over later at `pnpm dev` / `pnpm build`.
//
// Why the guard exists: the workspace settings in pnpm-workspace.yaml
// (virtualStoreDirMaxLength, allowBuilds, minimumReleaseAgeExclude) are
// pnpm 12 features. Older pnpm silently ignores them and lays out
// node_modules differently — install looks green, every later script breaks.

import process from "node:process";

const MIN_NODE_MAJOR = 24;
const REQUIRED_PNPM_MAJOR = 12;

const problems = [];

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < MIN_NODE_MAJOR) {
  problems.push(
    `Node v${process.versions.node} is too old: this repo needs Node >= ${MIN_NODE_MAJOR} (found ${nodeMajor}).`,
  );
}

const agent = process.env.npm_config_user_agent ?? "";
const pnpmMatch = /pnpm\/(\d+)\./.exec(agent);
if (!pnpmMatch) {
  problems.push(
    "This is a pnpm workspace, but the install was started by " +
      (agent ? `"${agent.split(" ")[0]}"` : "an unknown package manager") +
      ". npm and yarn cannot resolve the workspace: install with pnpm.",
  );
} else if (Number(pnpmMatch[1]) !== REQUIRED_PNPM_MAJOR) {
  problems.push(
    `pnpm v${pnpmMatch[1]} is not the required major: this repo needs pnpm ${REQUIRED_PNPM_MAJOR}.x ` +
      "(its workspace settings are pnpm-12 features; older majors silently ignore them and produce a broken install).",
  );
}

if (problems.length > 0) {
  console.error("✗ toolchain check failed:\n");
  for (const p of problems) console.error(`  - ${p}\n`);
  console.error(
    `Fix, then re-run:\n\n  npm i -g pnpm@${REQUIRED_PNPM_MAJOR}   # or: corepack enable, if your Node ships it\n  pnpm install --registry https://registry.npmjs.org/\n`,
  );
  process.exit(1);
}

console.log(
  `✓ toolchain ok: Node v${process.versions.node}, pnpm v${pnpmMatch[1]}`,
);
