#!/usr/bin/env bash
# Usage: S3_BUCKET=... CLOUDFRONT_DISTRIBUTION_ID=... SITE_URL=https://... scripts/deploy-s3.sh [--dry-run]
set -euo pipefail
cd "$(dirname "$0")/.."

: "${S3_BUCKET:?S3_BUCKET is required}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?CLOUDFRONT_DISTRIBUTION_ID is required}"
: "${SITE_URL:?SITE_URL is required}"

dry_run=false
case "${1:-}" in
  '') ;;
  --dry-run) dry_run=true ;;
  *) echo "Unknown option: $1 (only --dry-run is supported)" >&2; exit 2 ;;
esac

s3() {
  if "$dry_run"; then aws s3 "$@" --dryrun; else aws s3 "$@" --no-progress; fi
}

echo "==> Building $(git rev-parse --short HEAD)"
# BASE_PATH is for GitHub Pages; CloudFront serves this site from the domain root.
env -u BASE_PATH npm run build

echo "==> Uploading to S3"
# Old hashed assets stay in the bucket so pages that are already open keep working.
s3 sync dist/assets/ "s3://$S3_BUCKET/assets/" --cache-control "public,max-age=31536000,immutable"
s3 sync dist/ "s3://$S3_BUCKET/" --exclude "assets/*" --exclude index.html --cache-control no-cache
# index.html goes last: it must never point at assets that are not uploaded yet.
s3 cp dist/index.html "s3://$S3_BUCKET/index.html" --cache-control no-cache

if "$dry_run"; then
  echo "==> Dry run finished, nothing was changed"
  exit 0
fi

echo "==> Clearing the CloudFront cache"
invalidation_id=$(aws cloudfront create-invalidation \
  --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths '/*' \
  --query Invalidation.Id --output text)
aws cloudfront wait invalidation-completed \
  --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --id "$invalidation_id"

echo "==> Verifying $SITE_URL"
live_file=$(mktemp)
trap 'rm -f "$live_file"' EXIT
for file in dist/index.html dist/assets/*; do
  path=${file#dist/}
  curl -fsS --max-time 60 --retry 3 -o "$live_file" "${SITE_URL%/}/$path"
  if ! cmp -s "$live_file" "$file"; then
    echo "Live $path does not match this build" >&2
    exit 1
  fi
done
echo "==> Deployed $(git rev-parse --short HEAD) to $SITE_URL"
