# CMS

A headless CMS for Next.js websites.

[Release Specifications](spec/README.md) · [Behavioral Rules](docs/README.md)

## Content and Routing

`defineConfig` accepts a site's locales, default locale, prefix policy, and named page and post definitions. Each definition is a map of text or numeric fields. Fields can be required for publication and can hold either shared or localized values. Use `ContentValues<typeof fields>` to infer the combined published value type.

`validateContent(fields, scope, values, mode)` checks one shared or localized snapshot. Drafts can omit required fields. Publishing checks required fields in the selected scope.

`createRouteIndex(config, publishedRoutes)` takes published translations with an entry ID, locale, and locale-relative pathname. Include any blog base in the pathname. Pass kit-owned path prefixes through `reservedPaths`. The index exposes canonical paths and resolves incoming pathnames to content, a redirect, or a 404.

## Development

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
