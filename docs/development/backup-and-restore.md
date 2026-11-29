# Back Up and Restore a Site

Back up the PostgreSQL database together with the corresponding image bytes and the version of the site's config and migrations. PostgreSQL contains drafts, publications, image metadata, sessions and routes. The image bytes live in the configured filesystem directory or Blob store.

1. Take a consistent database backup with the hosting provider or `pg_dump --format=custom`. Record the site version and the storage location. Keep editor and storage credentials in the hosting manager's secret store.
2. Copy the local media directory or back up the Blob objects referenced by the database. Preserve the object keys and URLs, including historical images. For a consistent recovery point, complete the immutable media copy after the database snapshot.
3. Restore to an empty, isolated database using the hosting provider or `pg_restore`. Point a private test deployment at that database and its matching images. Keep isolated authentication credentials for the test deployment.
4. Run the migrations shipped with the target package and check the site's configuration with `cms-routes`. Sign in, inspect a draft and its history, render each published locale, and open an image from an older revision.
5. Verify the public origin, editor origin and storage settings before switching traffic to a recovered deployment. Rotate the editor session secret when recovering old session data.

## Acceptance Test

Restore a backup containing different draft and published values, two locales and a replaced image. Confirm the visitor receives the published snapshot and the editor can recover the older image from history.
