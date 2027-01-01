# Website

[![main: Deploy](https://github.com/SiegeSailor/website/actions/workflows/main-deploy.yml/badge.svg)](https://github.com/SiegeSailor/website/actions/workflows/main-deploy.yml)
[![main: Release](https://github.com/SiegeSailor/website/actions/workflows/main-release.yml/badge.svg)](https://github.com/SiegeSailor/website/actions/workflows/main-release.yml)
[![push: Verify](https://github.com/SiegeSailor/website/actions/workflows/push-verify.yml/badge.svg)](https://github.com/SiegeSailor/website/actions/workflows/push-verify.yml)

My personal website, a statically exported Next.js application published at `https://jinyu-zhang.com`.

## Overview

The repository holds the application, its articles, and the infrastructure that serves them:

- [`infrastructure/`](./infrastructure/README.md): How the site and its comments are served from AWS
- [`scripts/`](./scripts/README.md): The shell scripts for the deployed site
- [`source/`](./source/README.md): The Next.js application and the articles

My profile facts and the documents built from them live in the private [`SiegeSailor/vault-secrets`](https://github.com/SiegeSailor/vault-secrets).

## Documentation

[`CONTRIBUTING.md`](./CONTRIBUTING.md) explains how to run the site locally.

## License

The code and the writing are licensed separately:

- **Code and Code Snippets**: [MIT](./LICENSE-MIT.md)
- **Documentation and Articles**: [CC BY 4.0](./LICENSE-CC-BY.md)
