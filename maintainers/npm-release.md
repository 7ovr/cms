# Publish to npm

Publish `@7ovr/cms` manually from the release commit on `master`. Use Node.js 26, pnpm, and a personal npm account with 2FA and publish access to the `7ovr` organization.

1. Include the new `package.json` version in `develop`. Merge the release pull request from `develop` into `master` using a merge commit to preserve their shared history. Check out the merged commit, verify CI passed for it, and confirm `git status --short` is empty.
2. Run `pnpm install --frozen-lockfile`, then `npm pack`. This builds the package and prints the tarball name. Use that filename in the commands below.
3. Inspect the archive with `tar -tf 7ovr-cms-0.0.1.tgz`. Check the compiled entry points, migrations, docs, `LICENSE`, `THIRD_PARTY_NOTICES`, and `fonts/license.txt`. Install the tarball by absolute path in a clean Next.js test site and run `npx cms-migrate` against a disposable PostgreSQL database.
4. Run `npm login --registry=https://registry.npmjs.org`, then `npm whoami --registry=https://registry.npmjs.org` to check the publishing identity.
5. From the directory containing the tested tarball, publish that exact file and complete npm's authentication prompt:

```sh
npm publish ./7ovr-cms-0.0.1.tgz --access public --tag latest --registry=https://registry.npmjs.org
```

Verify `npm view @7ovr/cms dist-tags.latest --registry=https://registry.npmjs.org` reports the release version. In a fresh project without npm credentials, run `npm i @7ovr/cms`. Published versions are immutable. Use a new version for corrections. [npm Publishing Guide](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/)
