# Contributing

[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-%23FE5196?logo=conventionalcommits&logoColor=white)](https://conventionalcommits.org)

Every NPM command runs from the repository root, because the root scripts reach into the `source` workspace for you. [`CLAUDE.md`](./CLAUDE.md#commands) lists them.

> [!important]
> Never bump a version by hand. Semantic Release does it in [`main-release.yml`](./.github/workflows/main-release.yml), from the types of the commits pushed to `main`.

## Prerequisites

Node.js and NPM are enough to work on the site. The other tools are only for deploying by hand:

| Tool                                                   | Version   | Needed For        |
| ------------------------------------------------------ | --------- | ----------------- |
| [AWS CLI](https://aws.amazon.com/cli/)                 | `2.32.11` | Deploying by hand |
| [Node.js](https://nodejs.org/)                         | `26.5.0`  | Everything        |
| [NPM](https://www.npmjs.com/)                          | `11.17.0` | Everything        |
| [Terraform](https://developer.hashicorp.com/terraform) | `1.14.1`  | Deploying by hand |
| [TFLint](https://github.com/terraform-linters/tflint)  | `0.60.0`  | Deploying by hand |

> [!note]
> [`.nvmrc`](./.nvmrc) pins Node.js for you and for CI, so run `nvm install` after pulling a change to it.

## Getting Started

Install the dependencies and the Husky hook, then start the development server:

```shell
npm ci
npm run watch
```

> [!important]
> Install from the root. `cd source && npm ci` leaves out the root's development dependencies, so `prepare` finds no Husky and skips the hook without saying so.

## Working on a Scope

Each scope has its own guide:

- [`infrastructure/CONTRIBUTING.md`](./infrastructure/CONTRIBUTING.md): Credentials, the Terraform commands, and deploying by hand
- [`scripts/CONTRIBUTING.md`](./scripts/CONTRIBUTING.md): Adding and checking a shell script
- [`source/CONTRIBUTING.md`](./source/CONTRIBUTING.md): Adding a page, a component, an icon, or site copy
