# Route Configuration Changes

1. Set `DATABASE_URL` to the target database. Run `pnpm exec cms-migrate`, then `pnpm exec cms-routes src/lib/cms.ts` with the proposed config.
2. Review changed URLs, collisions, and incompatible published fields. Migrate or republish incompatible content and rerun the check.
3. For a default-language or prefix change, apply the reviewed mapping with `pnpm exec cms-routes src/lib/cms.ts --apply` during deployment. Deploy that config and refresh cached HTML and the sitemap.

## Acceptance Test

With English at `/about`, enable prefixing and check the change to `/en/about`. After deployment, verify the old URL redirects with its query string intact. If a URL such as `/` is reassigned, check that it serves the new owner. Confirm a failed collision check preserves current publications.
