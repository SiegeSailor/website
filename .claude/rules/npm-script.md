---
paths:
  - "package.json"
  - "source/package.json"
---

# Editing a Package Manifest

A root script delegates to its counterpart in the `source` workspace. The exceptions are `prepare`, `format`, and `format:check`, which run at the root because Husky and Prettier cover the whole repository.

Never bump a `version` field by hand, because it belongs to Semantic Release.

## Adding a Command

A new command touches 3 places, and nothing fails when 1 is missed:

1. [`source/package.json`](../../source/package.json), where the script runs
2. The root [`package.json`](../../package.json), as `npm run <script> --workspace source`
3. The table in [`CLAUDE.md`](../../CLAUDE.md#commands)
