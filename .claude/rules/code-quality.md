---
paths:
  - ".husky/*"
  - ".lintstagedrc.mjs"
  - ".prettierignore"
  - ".prettierrc.json"
  - "source/eslint.config.mjs"
---

# Checking Code Quality

Prettier owns formatting, ESLint owns correctness, and `tsc` owns types. CI runs all 3 through the [`verify`](../../.github/actions/verify/action.yml) action, and a Husky `pre-commit` hook runs them on every commit through [`.lintstagedrc.mjs`](../../.lintstagedrc.mjs):

- **ESLint**: Fixes the whole `source` workspace when a script file in it is staged
- **Prettier**: Formats and re-stages the staged files, Markdown included
- **`tsc`**: Checks the workspace when a `.ts` or `.tsx` file in it is staged

The commit aborts when any of them fails. Fix the code, and never skip the hook. Setting `HUSKY=0` before `npm ci` leaves it uninstalled. ESLint and its config stay in `source/`, while Prettier runs from the root. Neither covers Terraform or the shell scripts.
