# CMS

A headless CMS for Next.js App Router sites. Define editable fields in TypeScript and render them with your own components. Editors can save drafts, preview them on the site, and publish each language independently.

![The Home editor showing the language picker, content sections, hero fields, and publication details](docs/admin/editor.png)

## Add It to a Site

1. **Install the package.** For the v0.0.1 development build, run `npm pack` in this checkout, then `pnpm add <path-to-tarball>` in your Next.js project.
2. **Configure the site.** Set `DATABASE_URL` and `SITE_URL`, generate the editor credentials with `pnpm exec cms-credentials`, and run `pnpm exec cms-migrate`. Define your languages, pages, posts, and fields in `src/lib/cms.ts`.
3. **Connect the editor.** Mount the admin, API handlers, and public route using the [Next.js Integration Guide](docs/routing/next-integration.md). Create each page in your site setup with `store.createEntry("pages", model)`. Editors can edit pages, reuse uploaded images, and manage posts. Drafts autosave. Publishing is explicit. Deleted posts can be restored from Trash as drafts.

## Work on the Package

Use Node.js 26 and pnpm. Run `pnpm install --frozen-lockfile` and `pnpm hooks:install` once. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database to include database integration tests in `pnpm test`.

[Documentation](docs/README.md) / [Release Specification](spec/v0.0.1/plan.md) / [Example Next.js Site](fixtures/next-site)
