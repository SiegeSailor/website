# CLAUDE.md — Scripts

The shell scripts for the deployed site. [`README.md`](./README.md) says what each one does, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) holds the skeleton to copy and how to check a change.

## Constraints That Must Never Break

Every script carries these 2:

- **Guard the Working Directory First**: Test for a file that exists only at the root, such as `package-lock.json`, and fail with `[ERROR]` on stderr and exit 1. `package.json` does not work, because `source/` has 1 too. Never make a script work from its own directory instead
- **Never Prompt**: A script may run unattended, so detect anything that could block, such as a `sudo` password or a confirmation, and fail loudly instead

## Per-Script Constraints

Each of these belongs to 1 script:

- **`cloudfront-warm.sh` Reads the Deployed `sitemap.xml`**: Not the working tree, so it warms what is live even when the tree is ahead
- **`dynamodb-moderate.sh` Is the Only Way a Comment Goes Public**: It writes production data, and it validates the article and the comment ID before splicing them into a key, so keep that check in front of any new action

## Shape

Nothing lints the scripts, so these rules and the [Shell Style Guide](https://google.github.io/styleguide/shellguide.html) are the whole convention:

- **Comment the File and Every Function**: The file header says what the script does and which constraint the code cannot show, and a function's block lists `Globals`, `Arguments`, `Outputs`, and `Returns` where they apply
- **Declare with `readonly` and `local -r`**: Wherever the value does not change, and quote every expansion
- **Log with the Color Constants**: Under `[INFO]`, `[WARNING]`, `[ERROR]`, or `[DONE]`, with errors and warnings on stderr
- **One Job per Script**: Driven by a `main` that takes positional arguments as `"${1:-default}"`, and called last as `main "$@"`
- **Set `-o errexit` at the Top**: And `set -o monitor` only where the script supervises long-lived children
- **Take No New Dependencies**: Beyond `bash`, `curl`, `git`, and the tool the script exists to drive

## Naming

Name a script `<technology>-<action>.sh`, the tool it drives and then what it does to it, so scripts for the same tool sort together:

- **Leave `-<action>` Off When the Tool Has Only 1**: A linter that only lints is `<tool>.sh`, not `<tool>-lint.sh`
- **Never Lead with the Action**: `cloudfront-warm.sh`, not `warm-up-cloudfront-cache.sh`
