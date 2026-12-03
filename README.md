# CMS

A headless CMS for Webovr sites built with Next.js. Developers define the pages, routes, layouts, and editable fields in TypeScript. Clients edit copy, images, and translations, manage posts, and preview drafts before publishing.

![Home page in the CMS editor, with its content sections, hero fields, and publication details](docs/admin/editor.png)

## Add It to a Site

1. In the CMS checkout, run `pnpm install --frozen-lockfile` and `npm pack`. Install the resulting tarball in the site with `pnpm add <path-to-tarball>`.
2. In the site's `.env.local`, set `DATABASE_URL` and `SITE_URL`. Run `pnpm exec cms-credentials`. Keep the password in a password manager and add its `CMS_ADMIN_PASSWORD_HASH` and `BETTER_AUTH_SECRET` output to the environment. Run `pnpm exec cms-migrate`.
3. Define fields in `src/lib/cms.ts`, mount the routes, and seed the first page. Follow the [Next.js Integration Guide](docs/routing/next-integration.md).
4. Open `/admin`. **Save** keeps a draft. **Preview** shows the saved draft on the site. **Publish** asks for confirmation before going live.

## Work on the Package

Use Node.js 26 and pnpm. After installing dependencies, run `pnpm hooks:install` and `pnpm test`. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database for the database tests.

[Documentation](docs/README.md) / [Example Next.js Site](fixtures/next-site) / [Release Specification](spec/v0.0.1/plan.md)
