# Development Database

Run `cms-migrate` with the site's `DATABASE_URL` before starting an updated package. It applies pending migrations in order and verifies the checksums of previously applied migrations. Existing drafts and publications survive the upgrade.

Add schema changes as numbered SQL files in `migrations/` and register them in `src/postgres/migrate.ts`. Keep previously shipped migrations intact.
