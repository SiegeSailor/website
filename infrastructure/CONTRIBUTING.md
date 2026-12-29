# Contributing to Infrastructure

Read the [root guide](../CONTRIBUTING.md) first, which lists the required Terraform, TFLint, and AWS CLI versions.

> [!important]
> This is live production and it costs money. [`CLAUDE.md`](./CLAUDE.md) states what must never break and [how to add a resource](./CLAUDE.md#adding-a-resource).

## Credentials

Create an access key under [IAM / Security Credentials](https://us-east-1.console.aws.amazon.com/iam/home?region=us-east-1#/security_credentials/access-key-wizard) and store it, and Terraform picks it up:

```shell
aws configure
aws sts get-caller-identity  # verify the account and user
```

## Changing the Environment

Run the Terraform commands from `infrastructure/`, unlike the rest of the repository:

```shell
cd infrastructure/
terraform init
terraform fmt
tflint --init && tflint
terraform validate
terraform plan
```

Pushing to `main` applies the change, because [`main-deploy.yml`](../.github/workflows/main-deploy.yml) runs the same sequence with `fmt -check` and then `apply -auto-approve`. A change that fails locally fails the deploy.

## Deploying by Hand

Deploy by hand only when the workflow cannot run. Run `terraform apply` after the plan above, then build, sync, and invalidate from the repository root:

```shell
npm run build
aws s3 sync source/export "s3://$(terraform -chdir=infrastructure output -raw site_bucket_name)" --delete --exclude "*.DS_Store"
aws cloudfront create-invalidation --distribution-id "$(terraform -chdir=infrastructure output -raw cloudfront_distribution_id)" --paths "/*"
```

An invalidation empties the edge caches, so the next visitor to each page waits for S3. Run [`cloudfront-warm.sh`](../scripts/README.md) afterwards to fill them again.
