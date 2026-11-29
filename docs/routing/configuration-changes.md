# Route Configuration Changes

Run `pnpm exec cms-migrate` and then `pnpm exec cms-routes src/lib/cms.ts` with the proposed config and the target database. Review affected paths, collisions, and incompatible published fields. Migrate or republish older content when changing required fields or field types. Repeat the check until it succeeds.

For a root-language or prefix change, apply the reviewed mapping with `pnpm exec cms-routes src/lib/cms.ts --apply` as part of the coordinated deployment. Deploy the same config and refresh the site's cached HTML and sitemap. Read the new URL and request an old URL with a query string. Confirm that the redirect preserves it.

## Acceptance Test

If the default language changes, a public URL such as `/` can belong to a new translation. The command reports the new owner. Visitors to a reused URL see the new owner's publication. A vacated URL can redirect to its previous owner's new address.

Start with an English publication at `/about`, enable default-locale prefixing, and inspect the proposed change to `/en/about`. Confirm that two publications cannot claim the same public URL and a failed check leaves the previous publication intact.
