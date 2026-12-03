# Development Database

Run `pnpm exec cms-migrate` against the site's `DATABASE_URL` before starting an updated package. It applies pending migrations in order and checks the checksums of applied migrations.

Add schema changes as new numbered SQL files in `migrations/` and register them in `src/postgres/migrate.ts`. Preserve shipped migration files.
