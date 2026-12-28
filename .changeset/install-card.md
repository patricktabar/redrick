---
'@patricktabar/redrick-mcp': patch
---

The install card in the docs: a window with a package-manager segmented control (npm · yarn · pnpm · bun) and the commands for the selected manager, plus a copy button.

- `content/install-snippets.json` holds the snippets (`core`, `extras`, `mcp`, `start`) as install/run steps; the per-manager verbs (`npm i`/`npx -y`, `yarn add`/`yarn dlx`, `pnpm add`/`pnpm dlx`, `bun add`/`bunx`) are generated, so the four cannot drift.
- `content/docs` pages use `<!-- install: core -->`; the site rewrites it to `<InstallCard snippet="core" />` (prepare.mjs + MDXComponents), Storybook's DocPage mounts the same component. Getting started, Integration, MCP and the docs home use it instead of a single-manager bash block.
- The card is a plain React component with a CSS module on Redrick tokens; copy writes the commands without prompts or line continuations; arrow keys move the selection.
