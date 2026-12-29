# CLAUDE.md — Infrastructure

The single flat Terraform environment behind `jinyu-zhang.com`. [`README.md`](./README.md) says what is deployed and how a request is served, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) lists the commands.

> [!important]
> This is live production and it costs money. Never run `terraform apply`, `terraform destroy`, or any mutating `aws` command without explicit confirmation from Jin Yu Zhang. `plan`, `validate`, `fmt`, and `tflint` are always fine.

## Constraints That Must Never Break

Every change to a `.tf` file keeps these true:

- **ACM for CloudFront Lives in `us-east-1`**: Whatever `aws_region` says, which is why the `acm` module pins its own region
- **Both Buckets Set `force_destroy = true`**: A `terraform destroy` takes the site and the state with it, so treat the destroy path as unavailable
- **CloudFront Replaces Every 403 and 404**: With `/404.html`, whatever the origin, so the comments function answers readers with 200, 202, 400, or 405 only
- **Every Input Has a Default**: [`main-deploy.yml`](../.github/workflows/main-deploy.yml) sets only `aws_region`, so a value CI cannot supply, such as the comments secrets, is generated with `random_password`
- **State Is Remote and Shared**: Never commit `*.tfstate`, `*.tfvars`, or `.terraform/`, and never repoint the backend to try something out
- **The Cache Policies Are `create_before_destroy`**: The distribution references both, so a replacement has to exist before the old one is detached
- **The Hosted Zone Is Not Managed Here**: `jinyu-zhang.com` was bought through Route 53 by hand and is read with a `data` block, so destroying this environment leaves the domain alone
- **The Routing Function Touches Every Page**: It is inline in [`content-delivery-network.tf`](./content-delivery-network.tf), so before applying a change, test a path with and without a trailing slash, a nested path, and a real file extension. Never attach it to `/api/*`, where it would rewrite `/api/comments` to a file

## Adding a Resource

A new resource follows what the existing ones do:

- **Attach the Tags**: `local.module_tags` for the site, `local.comments_tags` for the comments, and `local.shared_tags` for anything both use
- **Build the Name from `locals`**: Never write `siegesailor-website-production-…` into a resource
- **Move Rather Than Recreate**: Renaming a resource means adding a `moved` block, so the state follows the address
- **Prefer a Well-Known Module**: A `terraform-aws-modules/*` module with a `~>` pin, as S3, ACM, and CloudFront use
