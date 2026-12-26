# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal site for www.jslowik.com, built with Nuxt 4, `@nuxt/content` v3 and Tailwind CSS 3. It is pre-rendered with `nuxt generate` into `.output/public/` and served as static files from S3 behind CloudFront. Use npm only. Node.js 26 is required (`.nvmrc`, `engines`).

## Commands

```sh
nvm install && npm ci
npm run dev                 # dev server
npm run generate            # static build into .output/public/ (what production ships)
npm run preview             # serve the generated output

node --test tests/dev-articles.test.mjs                 # DEV feed parsing/refresh (run in CI)
node --test infra/cloudfront/viewer-request.test.mjs    # CloudFront routing function (run in CI)
node --test --test-name-pattern "<substring>" <file>    # run a single test
```

The tests use the built-in `node:test` runner. They import `.ts` files directly through Node's type stripping, so there is no test framework or build step. No lint or typecheck script exists. Prettier is installed (`.prettierrc`: tabs, width 120, double quotes, trailing commas), so run it with `npx prettier --write <files>`.

## Architecture

**Pages and content.** `pages/` holds four routes: `/`, `/about`, `/resume` and `/blog`. Home, About and Résumé render markdown from `content/*.md` with `queryCollection("content").path(...)`. `content.config.ts` defines a single `content` collection with `source: "*.md"` (root only) and a `title`/`description` schema. Anything under `content/blog/` is outside the collection and is kept only as a historical reference.

**Blog comes from DEV Community, not markdown.** `pages/blog/index.vue` server-renders the static snapshot in `data/dev-articles.ts`. On mount it replaces that list with live posts from the DEV API, using `fetchDevArticles()` in `utils/dev-articles.ts`, which validates URLs, author and dates and falls back silently. To publish a post, add it to the snapshot (newest first). `tests/dev-articles.test.mjs` and the `blog/index.html` grep in CI assert specific snapshot entries, so update those assertions if you change them. Keep `utils/dev-articles.ts` and `data/` free of Nuxt auto-imports because the Node tests import them directly.

**Legacy blog URLs.** `nuxt.config.ts` `routeRules` pre-render 301 redirects for the two old `/blog/2023-*` posts. The `public/blog/*/_payload.json` files are deliberately empty Nuxt payloads that overwrite the old article data. CI checks both.

**SEO.** Every page calls `usePageSeo()` (`composables/usePageSeo.ts`). It sets the canonical URL, Open Graph and Twitter tags from `siteOrigin`. `utils/site.ts` (`siteOrigin`, `sitePages`) also drives `server/routes/sitemap.xml.ts` and `robots.txt.ts`, which are pre-rendered through `routeRules`. **Adding a page** means updating `sitePages`, the navbar list in `components/navbar.vue`, and the required-file and canonical checks in `.github/workflows/build.yml`.

**Styling.** The dark theme lives in `assets/css/main.scss`. It uses CSS custom properties (`--canvas`, `--panel`, `--ink`, `--copy`, `--accent`, …) and semantic classes (`site-shell`, `page-title`, `text-link`, `site-prose`, …) combined with Tailwind utilities and `prose` from the typography plugin. The `primary` and `color-1`…`color-4` colors in `tailwind.config.ts` are a legacy palette that current components don't use. Markdown external links get `target="_blank"` from the `rehype-external-links` config in `nuxt.config.ts`. The site has no UI component or icon library.

## Build and deployment

- **GitHub Actions** (`.github/workflows/build.yml`) is the primary pipeline. It runs on PRs, pushes to `main` and manual dispatch, in this order: it runs the DEV and CloudFront routing tests, generates the site, stamps the homepage with `<meta name="site-revision">`, and asserts a list of generated files, canonical tags, sitemap entries and redirects. Changes to routes, redirects, social images or the featured DEV article usually need matching edits there. Deployment runs only from `main`, and only when the `AUTO_DEPLOY_PRODUCTION` variable is `true` (on push) or the `deploy` input is set (on manual dispatch). It uses AWS OIDC, uploads `index.html` last, waits for CloudFront invalidation and then compares the live site byte-for-byte with the artifact.
- **CloudFront**: `infra/cloudfront/viewer-request.js` is a CloudFront Functions (JS 2.0 runtime) handler that rewrites extensionless paths to `…/index.html`, skipping `_nuxt`, `__nuxt_content` and `img`. `custom-error-responses.json` maps S3 403/404 responses to `/404.html`. Both are applied to the distribution by hand and are not deployed by CI.
- **`buildspec.yml`** is the legacy AWS CodeBuild pipeline (distribution `EY95NWP6MYHW0`). It skips the build when only `CLAUDE.md`, `GEMINI.md` or `.github/copilot-instructions.md` changed.
- `README.md` holds the full production setup, cutover and rollback runbook.
