# CMS

A headless CMS you can embed in a Next.js site. Developers define the pages, routes, layouts, and editable fields in TypeScript. Clients edit copy, images, and translations, manage posts, and preview drafts before publishing.

![Home page in the CMS editor, with its content sections, hero fields, and publication details](docs/admin/editor.png)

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
