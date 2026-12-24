# Office Power Landing Page

This directory contains the standalone Office Power landing page published at:

https://ginny-chang.github.io/office-power/0911.html

The source was copied from deployment commit
`646dda2cafdff3e0ab5b3b5dc8a735d5eb049783` so this package matches the
referenced production version.

## Develop

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
```

Set `BASE_PATH` when deploying below a URL prefix:

```bash
BASE_PATH=/office-power/ npm run build
```

## Deploy to production

Production is https://officepower.bahwancybertek.com, served by CloudFront from S3.

Production is deployed from the `release` branch only. `release` is protected, so
every change reaches it through a pull request.

1. Merge the version to deploy into `release`.
2. In GitHub, open **Actions** > **Deploy to production (S3 + CloudFront)**.
3. Click **Run workflow**. It always builds `release`.

GitHub shows the **Run workflow** button only when the workflow file is also on
the default branch (`main`).

The workflow runs `scripts/deploy-s3.sh`, which builds the site, uploads it to
S3, clears the CloudFront cache, and checks that the live files match the build.
To roll back, revert the commit on `release` through a pull request and deploy
again.

The workflow reads `AWS_DEPLOY_ROLE_ARN`, `S3_BUCKET`, and
`CLOUDFRONT_DISTRIBUTION_ID` from the secrets of the `aws-production`
environment.

### Deploy from your machine

Create `.env.deploy` in the project root once. Git ignores this file.

```bash
S3_BUCKET=<bucket>
CLOUDFRONT_DISTRIBUTION_ID=<id>
SITE_URL=https://officepower.bahwancybertek.com
```

Then deploy `release`:

```bash
git switch release
git pull --ff-only
npm run deploy
```

The script stops if your checkout differs from `origin/release` or has
uncommitted changes.

If the AWS login has expired, run `aws sso login` first. To see what would be
uploaded without changing anything, run `npm run deploy -- --dry-run`.
