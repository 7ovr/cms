<img src="https://7ovr.com/apple-icon.png" alt="" width="56" height="56" />

# 7Ovr CMS

A headless CMS for Next.js sites. Define the pages, routes, layouts, and editable fields in TypeScript. Give clients a place to edit copy, replace images, manage posts, and preview each translation before publishing.

## Add It to a Site

1. Install the latest public release with `npm i @7ovr/cms`. Before the first release, follow the [Local Install Instructions](docs/routing/next-integration.md#configure-the-site).
2. In the site's `.env.local`, set `DATABASE_URL` and `SITE_URL`. Run `npx cms-credentials`. Keep the password in a password manager and add its `CMS_ADMIN_PASSWORD_HASH` and `BETTER_AUTH_SECRET` output to the environment. Run `npx cms-migrate`.
3. Define fields in `src/lib/cms.ts`, mount the routes, and seed the first page. Follow the [Next.js Integration Guide](docs/routing/next-integration.md).
4. Open `/admin`. **Save** keeps a draft. **Preview** shows the saved draft on the site. **Publish** asks for confirmation before going live.

Installed docs are in `node_modules/@7ovr/cms/docs/`. Start with `routing/next-integration.md`.

## Work on the Package

Use Node.js 26 and pnpm. After installing dependencies, run `pnpm hooks:install` and `pnpm test`. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database for the database tests.

[Documentation](docs/README.md) / [Publish to npm](docs/distribution/package-visibility.md)

The CMS uses the [MIT License](LICENSE). The bundled Geist fonts use the [SIL Open Font License](fonts/license.txt).
