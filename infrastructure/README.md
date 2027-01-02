# Infrastructure

1 flat Terraform environment, `production`, that serves the static export from S3 through CloudFront on `jinyu-zhang.com`, with the comments API on the same distribution. It has no modules of its own and no workspaces.

## Files

Each file in `infrastructure/` describes 1 part of the environment:

- [`backend.tf`](./backend.tf): The S3 state backend, with `use_lockfile`
- [`budget.tf`](./budget.tf): A \$10 monthly budget with email alerts at 80% and 100%
- [`comments.tf`](./comments.tf): The comments table, function, HTTP API, secrets, and email topic
- [`content-delivery-network.tf`](./content-delivery-network.tf): The certificate, the cache policies, the routing function, and the distribution
- [`domain.tf`](./domain.tf): The Route 53 A and AAAA aliases for the apex and `www`
- [`functions/comments/index.mjs`](./functions/comments/index.mjs): The comments function, zipped at plan time
- [`locals.tf`](./locals.tf): The names and the tags
- [`main.tf`](./main.tf): The AWS provider and its `default_tags`
- [`outputs.tf`](./outputs.tf): The region, the environment, the bucket name, and the distribution ID
- [`storage.tf`](./storage.tf): The state bucket, the site bucket, and the policy that lets only CloudFront read the site
- [`terraform.tf`](./terraform.tf): The required Terraform and provider versions
- [`variables.tf`](./variables.tf): `aws_region`, the only input

## How a Request Is Served

The site bucket blocks all public access, and only CloudFront can read it, through an Origin Access Control. A static export has no server to route requests, so a CloudFront function rewrites `/` to `/index.html` and `/about` to `/about.html`, and redirects `/blog` to `/`. S3 answers a missing file with 403, so both 403 and 404 show `/404.html`.

HTML and documents are cached for 300 seconds by default and 3,600 at most, and every deploy invalidates them. `/_next/static/*` and `/images/*` use the AWS-managed `CachingOptimized` policy.

## How a Comment Is Served

`/api/*` skips the routing function and goes to an API Gateway HTTP API in front of 1 Lambda function:

- **Reading**: A `GET` returns an article's approved comments, cached for 60 seconds per article
- **Writing**: A `POST` is validated, stored in DynamoDB as pending, and emailed through SNS. The reader's address is kept only as a keyed hash
- **Moderating**: Nothing is shown until [`dynamodb-moderate.sh`](../scripts/README.md) approves it

CloudFront adds a secret `X-Origin-Verify` header that the function requires, so calling the public `execute-api` URL directly is refused. The API is throttled to 2 requests per second with a burst of 5, shared by every reader, which caps the cost of a flood rather than stopping 1 sender.

## Names, Tags, and Cost

Names follow `${project}-${environment}-${module}`, e.g., `siegesailor-website-production-client`. Every resource is tagged with `CostCenter`, `Environment`, `ManagedBy`, and `Project`, and those of the site or the comments add `Module`, so the bill shows what each part costs.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) to change or deploy it.
