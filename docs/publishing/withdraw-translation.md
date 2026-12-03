# Withdraw a Translation

Select **Unpublish** on a post. For a fixed page, run `store.unpublish(scope, expectedRevision)` in a server-side maintenance script and refresh the site's caches.

The draft and history remain available. The withdrawn URL drops out of the sitemap and the remaining languages' alternates.

## Acceptance Test

Publish two languages, withdraw one, and check its URL, the sitemap, and the remaining alternates. Republish from its saved draft.
