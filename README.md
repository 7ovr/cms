# CMS

A headless CMS for Next.js websites.

[Release Specifications](spec/README.md) · [Behavioral Rules](docs/README.md)

## Development

Use Node.js 26 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm hooks:install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

Run `pnpm format` to apply formatting. Run `npm pack` to build the package and inspect the tarball intended for consumers.
