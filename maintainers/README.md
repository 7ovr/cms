# Work on the CMS

Branch from `develop` and target it with pull requests. When ready to release, open a pull request from `develop` to `master`.

Use Node.js 26 and pnpm. Run `pnpm install --frozen-lockfile`, then `pnpm hooks:install`. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database and run `pnpm test`.

[Repository Conventions](../CLAUDE.md) / [Publish to npm](npm-release.md)
