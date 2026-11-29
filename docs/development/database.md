# Development Database

Keep the current schema in migrations/001-initial.sql until the first production deployment. Edit the file in place. Reset the disposable development database and seed it when the baseline changes. In the training kit, run pnpm cms:sync followed by pnpm cms:reset. An unchanged baseline can be applied repeatedly without affecting edits.

Freeze that baseline when the first production site goes live. Ship subsequent schema changes as numbered migrations that preserve existing data.
