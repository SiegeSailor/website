# Scripts

The shell scripts I run by hand against the deployed site. Every name reads `<technology>-<action>.sh`, so it says which tool the script drives.

## Usage

Run every script from the repository root, with the AWS credentials from [`infrastructure/CONTRIBUTING.md`](../infrastructure/CONTRIBUTING.md#credentials) for `dynamodb-moderate.sh`.

### Warming the Cache

[`cloudfront-warm.sh`](./cloudfront-warm.sh) requests every page in the deployed sitemap, so CloudFront caches each again after an invalidation. It targets `https://jinyu-zhang.com` by default and exits 1 unless every page returns 200:

```shell
bash scripts/cloudfront-warm.sh [domain] [protocol]
```

### Moderating the Comments

[`dynamodb-moderate.sh`](./dynamodb-moderate.sh) lists the comments, and approves, rejects, or replies to 1. Its options follow Docker's style, and `--help` prints them all. The email for each new comment carries its exact `approve` and `reject` lines:

```shell
bash scripts/dynamodb-moderate.sh list
bash scripts/dynamodb-moderate.sh list --filter status=pending
bash scripts/dynamodb-moderate.sh approve <article> <id>
bash scripts/dynamodb-moderate.sh reject <article> <id>
bash scripts/dynamodb-moderate.sh reply [--author "<name>"] <article> <id> "<text>"
```

A `reply` approves the comment it answers and publishes the reply as the author, by default "Jin Yu Zhang". Any change shows on the site within 1 minute.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) to add or change a script.
