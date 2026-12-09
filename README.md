# Jslowik.com

Built with Nuxt, Nuxt Content, and Tailwind CSS.

## Local development

With `nvm` installed, use the Node.js version in `.nvmrc` (Node.js 26).

```sh
nvm install
npm ci
npm run dev
```

Run `npm run generate` to generate the static site in `.output/public/`.

## Blog publishing

Publish new posts on [DEV Community](https://dev.to/jslow421). The blog page loads up to 30 public DEV posts in the browser and links readers to the originals. Historical Markdown is kept in `content/blog/` for reference. The two previous article URLs redirect to the blog page or the corresponding DEV article. The empty payloads in `public/blog/` replace the previous article data files when the site is published.

## GitHub Actions

The **Build static site** workflow runs on pull requests, pushes to `main`, and manual runs. It runs `npm ci` and `npm run generate`, checks that the main pages were generated, and uploads `.output/public/` as the `static-site` artifact. After the production cutover, successful builds from pushes to `main` deploy automatically, including pull request merges and direct pushes. Pull requests build only, and manual runs on `main` deploy when `deploy` is enabled.

## AWS publication

The legacy AWS CodeBuild project uses `buildspec.yml` for publication. Set up the GitHub Actions production environment and AWS OIDC trust before publishing with GitHub Actions.

1. Verify the AWS account, S3 bucket and region, and any publication prefix against the CodeBuild artifact settings and CloudFront origin configuration. Confirm that `EY95NWP6MYHW0` in `buildspec.yml` is the intended CloudFront distribution.
2. Create a GitHub environment named `production`. Under deployment branches and tags, allow only `main`. You can use required reviewers if you want a separate approval step. Store these values as environment variables.

   | Variable | Value |
   | --- | --- |
   | `AWS_ACCOUNT_ID` | Verified 12-digit AWS account ID |
   | `AWS_ROLE_ARN` | ARN of the production publisher role in that account |
   | `AWS_REGION` | Region of the destination bucket |
   | `AWS_S3_BUCKET` | Destination bucket name |
   | `AWS_S3_PREFIX` | Leave empty for the bucket root, or enter a slash-separated prefix without leading or trailing slashes. Start each segment with a letter, digit, underscore, or hyphen. Remaining characters can also include periods. |
   | `AWS_CLOUDFRONT_DISTRIBUTION_ID` | Verified production distribution ID |

3. Configure the publisher role to trust the GitHub OIDC provider `token.actions.githubusercontent.com` for `sts:AssumeRoleWithWebIdentity`. Require audience `sts.amazonaws.com` and the exact subject for this repository and the `production` environment. The standard subject is `repo:OWNER/REPO:environment:production`. Use the repository's exact subject format if it uses immutable owner and repository IDs. Grant `s3:ListBucket` on the destination bucket, limited to the publication prefix if applicable, `s3:PutObject` on the destination objects, and `cloudfront:CreateInvalidation` on the specific distribution. If the bucket uses a customer-managed KMS key, also scope the required encryption permissions to that key. [GitHub OIDC setup for AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)

### Cutover and rollback

During the approved cutover, preserve the last known-good revision and its compatible Node.js runtime for rollback. If the CodeBuild project has a webhook, record its filter groups and disable it before the first GitHub Actions production deployment. Cancel any queued CodeBuild builds or let them finish, and let any in-progress publication finish before proceeding. Verify that CodeBuild can use Node.js 26 before running it against the refreshed site.

When the deployment is authorized, run **Build static site** on `main` with `deploy` enabled. If `production` has required reviewers, have an eligible reviewer approve the job. The deployment requires the build's commit to still be the tip of `main`. If the job reports a stale revision, dispatch a fresh run. The job syncs the build's Nuxt assets to S3 before publishing the remaining files, retains existing objects, and requests a CloudFront invalidation after both syncs succeed. Check the live site after the invalidation completes.

After verifying the first GitHub Actions deployment, set `AUTO_DEPLOY_PRODUCTION` to `true` under **Settings → Secrets and variables → Actions → Variables → Repository variables**. This enables deployment on future `main` pushes. Earlier pushes do not rerun when the variable changes. To publish the current revision without a new push, use the manual run above.

To roll back, set `AUTO_DEPLOY_PRODUCTION` to `false` and stop dispatching GitHub Actions production runs. For runs from `main` pushes or manual runs with `deploy` enabled, cancel any still building, queued, or awaiting approval, or wait for them to finish. Let any active publication finish and verify that no production runs remain before restoring the old revision.

With automatic publication paused, manually republish the last known-good revision using its recorded runtime. Wait for the build to succeed and verify that the site objects are restored in S3. The legacy buildspec requests invalidation in `POST_BUILD`, before `UPLOAD_ARTIFACTS`. Request a fresh CloudFront invalidation after verifying the restored objects, wait for it to complete, and check the live site. To resume automatic CodeBuild publication after disabling its webhook, re-enable it with its recorded filters once `main` points to a revision verified for publication with the configured CodeBuild runtime. [AWS CodeBuild phase order](https://docs.aws.amazon.com/codebuild/latest/userguide/view-build-details-phases.html)
