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

Publish new posts on [DEV Community](https://dev.to/jslow421). Update `data/dev-articles.ts` to include new posts in the generated blog HTML. In the browser, a successful DEV request refreshes the list with up to 30 public posts. Readers can still follow the generated links when DEV’s feed is unavailable or JavaScript is disabled. Historical Markdown is kept in `content/blog/` for reference. The two previous article URLs redirect to the blog page or the corresponding DEV article. The empty payloads in `public/blog/` replace the previous article data files when the site is published.

## GitHub Actions

The **Build static site** workflow runs on pull requests, pushes to `main`, and manual runs. It tests DEV refresh and CloudFront routing, generates the site, checks the output, stamps the homepage with the Git commit SHA, and uploads `.output/public/` as the `static-site` artifact. Pull requests build only. Manual runs on `main` deploy when `deploy` is enabled. Pushes to `main` deploy when the `AUTO_DEPLOY_PRODUCTION` repository variable is `true`.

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

3. Configure the publisher role to trust the GitHub OIDC provider `token.actions.githubusercontent.com` for `sts:AssumeRoleWithWebIdentity`. Require audience `sts.amazonaws.com` and the exact subject for this repository and the `production` environment. The standard subject is `repo:OWNER/REPO:environment:production`. Use the repository's exact subject format if it uses immutable owner and repository IDs. Grant `s3:PutObject` on the destination objects and `cloudfront:CreateInvalidation` and `cloudfront:GetInvalidation` on the specific distribution. If the bucket uses a customer-managed KMS key, also scope the required encryption permissions to that key. [GitHub OIDC setup for AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)

### CloudFront routing

On distribution `EY95NWP6MYHW0`, use the S3 REST origin and `index.html` as the default root object. Publish [the routing function](infra/cloudfront/viewer-request.js) with the CloudFront Functions JavaScript 2.0 runtime and associate it with the default cache behavior's **Viewer request** event. It maps extensionless page requests and directory URLs to the generated `index.html` files while preserving their public URLs. Run `node --test infra/cloudfront/viewer-request.test.mjs` to check the route mapping locally. [CloudFront URL rewrite example](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/example_cloudfront_functions_url_rewrite_single_page_apps_section.html)

Use the [custom error response configuration](infra/cloudfront/custom-error-responses.json) to serve `/404.html` with HTTP 404 for origin HTTP 403 and 404 responses, with a 10-second error caching minimum TTL. An S3 REST origin can report a missing key as 403. Nuxt generates `/404.html` as a client-rendered shell, and CloudFront supplies the error status in the initial response. After changing the distribution, wait for it to deploy and run production verification. Check a direct request to `/blog` for the rendered article list and an unused page path for HTTP 404.

### Cutover and rollback

During the approved cutover, preserve the last known-good revision and its compatible Node.js runtime for rollback. If the CodeBuild project has a webhook, record its filter groups and disable it before the first GitHub Actions production deployment. Cancel any queued CodeBuild builds or let them finish, and let any in-progress publication finish before proceeding. Verify that CodeBuild can use Node.js 26 before running it against the refreshed site.

When the deployment is authorized, run **Build static site** on `main` with `deploy` enabled. If `production` has required reviewers, have an eligible reviewer approve the job. The deployment requires the build's commit to still be the tip of `main`. If the job reports a stale revision, dispatch a fresh run. The job verifies the downloaded homepage's commit SHA, uploads all files in the build artifact, and publishes the homepage last. It retains existing objects outside the artifact. The job waits for its CloudFront invalidation to complete, then compares the public homepage, about, blog, résumé, sitemap, social preview, and a Nuxt asset with the downloaded artifact byte for byte.

After verifying the first GitHub Actions deployment, set `AUTO_DEPLOY_PRODUCTION` to `true` under **Settings → Secrets and variables → Actions → Variables → Repository variables**. This enables deployment on future `main` pushes. Earlier pushes do not rerun when the variable changes. To publish the current revision without a new push, use the manual run above.

To roll back, set `AUTO_DEPLOY_PRODUCTION` to `false` and stop dispatching GitHub Actions production runs. For runs from `main` pushes or manual runs with `deploy` enabled, cancel any still building, queued, or awaiting approval, or wait for them to finish. Let any active publication finish and verify that no production runs remain before restoring the old revision.

With automatic publication paused, manually republish the last known-good revision using its recorded runtime. Wait for the build to succeed and verify that the site objects are restored in S3. The legacy buildspec requests invalidation in `POST_BUILD`, before `UPLOAD_ARTIFACTS`. Request a fresh CloudFront invalidation after verifying the restored objects, wait for it to complete, and check the live site. To resume automatic CodeBuild publication after disabling its webhook, re-enable it with its recorded filters once `main` points to a revision verified for publication with the configured CodeBuild runtime. [AWS CodeBuild phase order](https://docs.aws.amazon.com/codebuild/latest/userguide/view-build-details-phases.html)
