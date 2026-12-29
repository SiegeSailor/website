---
paths:
  - ".github/workflows/*.yml"
  - ".github/actions/**/action.yml"
---

# Writing a Workflow

1 workflow does 1 task, as a single job with a single outcome. A second outcome, such as a deploy that also pushes a README, becomes a second file. The workflows live in [`.github/workflows/`](../../.github/workflows/):

- [`main-deploy.yml`](../../.github/workflows/main-deploy.yml): Builds, applies Terraform, syncs to S3, and invalidates CloudFront, on a push to `main` that touches `source/`, `infrastructure/`, or the lockfile, or by hand
- [`main-release.yml`](../../.github/workflows/main-release.yml): Runs Semantic Release, on every push to `main` or by hand
- [`push-verify.yml`](../../.github/workflows/push-verify.yml): Checks format, lint, and types, on a push to any branch that touches `source/`, the lockfile, or a shared action

> [!important]
> Documents under `source/` and `infrastructure/` match the filter of `main-deploy.yml` too, so pushing a change to one deploys production.

Renaming a workflow breaks the list above and the badges in [`README.md`](../../README.md), so update both in the same commit. Confirm the file parses before finishing:

```shell
node -e "console.log(require('js-yaml').load(require('fs').readFileSync('.github/workflows/<file>.yml','utf8')).name)"
```

## Naming

A run is identifiable from its title alone, and no field ends with a period:

| Field       | Format                                | Example                                |
| ----------- | ------------------------------------- | -------------------------------------- |
| Filename    | `<branch\|trigger>-<context>.yml`     | `main-deploy.yml`                      |
| Job `name`  | Title Case, what the job produces     | `Build and Deploy`                     |
| `name`      | `<branch\|trigger>: <context>`        | `main: Deploy`                         |
| `run-name`  | `<name>` plus what identifies the run | `main: Deploy <ref>@<sha> by @<actor>` |
| Step `name` | Sentence case, imperative             | `Install dependencies`                 |

A `run-name` is fixed before the first step runs, so it reads only `github`, `inputs`, and `vars`. Write a value the run computes, such as a released version, to `$GITHUB_STEP_SUMMARY` instead.

## Shared Steps

The steps workflows share live once, in [`.github/actions/`](../../.github/actions/), as composite actions. A composite action runs inside the calling job, so it costs no second runner and no second `npm ci`, which a reusable `workflow_call` would:

- [`setup-workspace`](../../.github/actions/setup-workspace/action.yml): Sets up Node.js from `.nvmrc` and runs `npm ci`, in all 3 workflows
- [`verify`](../../.github/actions/verify/action.yml): Runs `format:check`, `lint`, and `typecheck`, in `push-verify.yml` and `main-deploy.yml`

`main-deploy.yml` repeats the checks because there is no branch protection and no pull request, so nothing else stops a broken push to `main` from shipping. Know these before editing an action:

- **`checkout` Stays in the Workflow**: The runner reads `action.yml` from the checked-out repository, so a local action cannot run before it
- **Local Actions Are Pathed from the Root**: Even when 1 is nested in another action's folder
- **Names Read `<action>-<technology>`**: As GitHub's own do, e.g., `setup-node`, unlike the `<technology>-<action>` of the [shell scripts](../../scripts/CLAUDE.md)
- **`run` Steps Need `shell: bash`**: A composite action has no default shell
- **`verify` Installs Nothing**: `setup-workspace` owns `node_modules`, so removing or reordering the checks cannot break a later step

## Required Parts

A new workflow is not done until it has each of these:

- **Concurrency**: A `concurrency.group` named after the workflow, with `cancel-in-progress: true` only where a superseded run is worthless, and never on a deploy or a release
- **Environment**: `environment: production` when it reads `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, or the `AWS_REGION` variable, as only `main-deploy.yml` does
- **Paths**: A `paths:` filter that includes the workflow's own file, except on `main-release.yml`, where any push may release. Only `push-verify.yml` lists `.github/actions/**`, because a CI-only change must not deploy production
- **Permissions**: The narrowest the job needs, which is `contents: read` unless it writes
- **Pins**: Actions to a major, e.g., `actions/checkout@v7`, and tools to an exact version, e.g., `terraform_version: 1.14.1`
- **Schema**: `# yaml-language-server: $schema=https://json.schemastore.org/github-workflow.json` on line 1
- **Setup**: `Setup workspace` directly after `Checkout`, never its own `actions/setup-node`
