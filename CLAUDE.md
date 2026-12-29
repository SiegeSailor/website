# CLAUDE.md

The personal website of Jin Yu Zhang, a statically exported Next.js site served from S3 behind CloudFront. [`README.md`](./README.md) says what the project is, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) how to set it up.

Path-scoped conventions live in [`.claude/rules/`](./.claude/rules/). Read the ones whose `paths:` match the files being edited.

## Repository Layout

The repository is 1 NPM workspace:

- [`/`](./): `package.json` owns the version and the only `package-lock.json`
  - [`source/`](./source/): The only member workspace, the Next.js application
    - [`source/articles/`](./source/articles/): The articles, as Markdown read from disk at build time
    - [`source/settings/content.ts`](./source/settings/content.ts): The rest of the site's copy, as plain typed constants

## Commands

Every command runs from the root:

| Command             | Does                                          |
| ------------------- | --------------------------------------------- |
| `npm ci`            | Installs from the root lockfile               |
| `npm run build`     | Exports the static site to `source/export/`   |
| `npm run format`    | Writes with Prettier, `format:check` verifies |
| `npm run lint`      | Checks with ESLint, `lint:fix` fixes          |
| `npm run typecheck` | Runs `tsc --noEmit`                           |
| `npm run watch`     | Starts the development server on port 3000    |

The shell scripts are in [`scripts/README.md`](./scripts/README.md), and the Terraform commands in [`infrastructure/CONTRIBUTING.md`](./infrastructure/CONTRIBUTING.md).

## Scopes

Besides the workspace and standard folders, e.g., `.github/` and `.husky/`, the project is split into scopes. Each is named for its folder, keeps its must-not-break rules in its own `CLAUDE.md`, and lends its **Commit Scope** to the `<scope>` of a commit message:

| Scope                                  | Commit Scope     | Contents                                            |
| -------------------------------------- | ---------------- | --------------------------------------------------- |
| [`/`](./)                              | -                | Shared setup, rules, skills, and CI workflows       |
| [`infrastructure/`](./infrastructure/) | `infrastructure` | The Terraform environment for the site and comments |
| [`scripts/`](./scripts/)               | `scripts`        | The shell scripts for the deployed site             |
| [`source/`](./source/)                 | `website`        | The Next.js application, its articles, and its copy |

> [!note]
> Read a scope's `CLAUDE.md` before editing anything inside it. A change that spans scopes, or that sits at the root, takes no `<scope>`.

## Profile Facts Live Elsewhere

The résumé, the GitHub profile README, and the facts behind them live in the private [`SiegeSailor/vault-secrets`](https://github.com/SiegeSailor/vault-secrets). This repository holds only what the website renders.

When a profile fact changes there, bring it across with that repository's [`updating-website`](https://github.com/SiegeSailor/vault-secrets/blob/main/.claude/skills/updating-website/SKILL.md) skill, run from there. Never edit `settings/content.ts` from memory.

## Universal Rules

These hold everywhere, and the linked document states each in full:

- **Keep Everything under `app/` Statically Exportable**: [`source/CLAUDE.md`](./source/CLAUDE.md)
- **Never Apply Terraform without Confirmation**: [`infrastructure/CLAUDE.md`](./infrastructure/CLAUDE.md)

Commit messages follow the `conventions:committing` skill, which reads the scope table above, and documents follow the `conventions:documenting` skill. Both come from [`SiegeSailor/claude-plugins-marketplace`](https://github.com/SiegeSailor/claude-plugins-marketplace).
