# CMS

A headless CMS for Next.js websites.

[Release Specifications](spec/README.md) · [Behavioral Rules](docs/README.md)

## Content and Routing

`defineConfig` accepts a site's locales, default locale, prefix policy, and named page and post definitions. Each definition is a map of text or numeric fields. Fields can be required for publication and can hold either shared or localized values. Use `ContentValues<typeof fields>` to infer the combined published value type.

`validateContent(fields, scope, values, mode)` checks one shared or localized snapshot. Drafts can omit required fields. Publishing checks required fields in the selected scope.

`createRouteIndex(config, publishedRoutes)` takes published translations with an entry ID, locale, and locale-relative pathname. Include any blog base in the pathname. Pass kit-owned path prefixes through `reservedPaths`. The index exposes canonical paths and resolves incoming pathnames to content, a redirect, or a 404.

## Development

### PostgreSQL

Use a dedicated PostgreSQL database for each site. Set `DATABASE_URL` in the deployment environment and run `pnpm exec cms-migrate` from the consuming project. The command applies the packaged SQL migrations in order. Rerunning it preserves existing entries and history.

Server code can import `openStore(config, url)` from `@7ovr/cms/postgres`. Reuse the store across requests. Create an entry against a named page or post definition, then use its ID and a locale to select a translation. A null locale selects shared fields.

- `saveDraft(scope, expectedRevision, snapshot)` accepts a complete scoped snapshot of content and its locale-relative path. Supply revision zero for a new scope and a null path for shared fields.
- `publish(scope, expectedRevision)` validates the draft and records an immutable publication. A stale revision raises `RevisionConflict`. Both operations return the new revision.
- `readPublished(scope)` merges the live shared fields with the published translation. `publishedRoutes()` indexes published translation paths.
- `readDraft(scope)`, `history(scope)`, and `restoreDraft(scope, expectedRevision, publicationRevision)` support editor workflows. Call these from trusted server code. Restoring changes only the draft.

Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database to run the integration test with `pnpm test`. The test creates its own entries and leaves their history in that database. CI supplies a fresh database.

### Local Checks

Use Node.js 26 and pnpm. CI uses pnpm 12.5.1.

```sh
pnpm install --frozen-lockfile
pnpm hooks:install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

Run `pnpm format` to apply formatting. Run `npm pack` to build the package and inspect the tarball intended for consumers.
