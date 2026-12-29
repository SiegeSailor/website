# Contributing to Scripts

Read the [root guide](../CONTRIBUTING.md) first, then [`CLAUDE.md`](./CLAUDE.md), which states the naming, the shape, and the constraints every script follows.

## Adding a Script

Add a script only when the work needs a shell, such as process supervision, `curl` fan-out, or a system binary that a workflow and a laptop call the same way. Anything the application can do itself belongs in [`source/`](../source/).

1. Copy the skeleton below to `scripts/<technology>-<action>.sh`
2. Describe it in [`README.md`](./README.md) when a person runs it, or wire it into the root [`package.json`](../package.json) when an NPM script calls it
3. [Check it](#checking-a-change)

```bash
#!/bin/bash
#
# One or two sentences on what this does, and any constraint the code cannot
# show, such as why a flag is set and what breaks without it.

set -o errexit

readonly BLUE="\033[0;34m"
readonly GREEN="\033[0;32m"
readonly YELLOW="\033[1;33m"
readonly NONE="\033[0m"

#######################################
# Main function.
# Arguments:
#   $1 - What it is (default: a-default)
# Outputs:
#   What the caller gets
#######################################
main() {
  # Only the root has a lockfile; source/ has a package.json of its own.
  if [ ! -f "package-lock.json" ]; then
    echo -e "${YELLOW}[ERROR] This script must be run from the root directory${NONE}" >&2
    exit 1
  fi

  local -r target="${1:-a-default}"

  echo -e "${GREEN}[INFO] Starting ${target}${NONE}"
  echo -e "${BLUE}[DONE] Finished ${target}${NONE}"
}

main "$@"
```

## Renaming or Removing a Script

Trace every caller first: the root [`package.json`](../package.json), [`release.config.mjs`](../release.config.mjs), [`.github/workflows/`](../.github/workflows/), the [comments function](../infrastructure/functions/comments/index.mjs), whose emails carry `dynamodb-moderate.sh` commands, and the documents that link it. Delete a script nothing calls and nobody runs.

## Checking a Change

There is no test suite. Run the script from the root, then from a subdirectory to confirm the guard fires:

```shell
bash scripts/<script>.sh
(cd source && bash ../scripts/<script>.sh)  # must fail with [ERROR]
```

When a script supervises child processes, also confirm that 1 Ctrl-C leaves none of them behind.
