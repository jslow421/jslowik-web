# Copilot instructions

[CLAUDE.md](../CLAUDE.md) is the full project guidance and applies to any coding agent. Read it before making changes, and put detailed updates there. The essentials:

- Personal site built with Nuxt 4, `@nuxt/content` v3 and Tailwind CSS 3, statically generated into `.output/public/` and served from S3 behind CloudFront.
- Use npm only, with Node.js 26.
- Home, About and Résumé render from `content/*.md`. The blog comes from DEV Community: a snapshot in `data/dev-articles.ts`, refreshed in the browser. Markdown in `content/blog/` is historical and is not published.
- There is no UI component or icon library. Don't add one unless asked.
- GitHub Actions (`.github/workflows/build.yml`) is the primary pipeline. `buildspec.yml` is the legacy CodeBuild one.
- Run `node --test tests/dev-articles.test.mjs` and `npm run generate` to check changes.
