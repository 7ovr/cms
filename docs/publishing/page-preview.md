# Page preview

Give the packaged admin a same-origin `previewPath`. The editor supplies `entryId` and `locale` as query parameters. A Next.js server page calls `await cms.preview({ entryId, locale })` and dispatches to the matching host component using the returned `kind` and `model`. This helper checks the editor session using the request headers and returns the saved draft, including incomplete fields. Missing drafts and unauthorized requests render the site's 404 page.

Serve the preview dynamically with private, no-store caching and no indexing. Permit framing by the same origin for this route. Published pages continue to read from the publication store.

## Acceptance test

Save a translation with a new headline and image. Open Preview and check both in the site's page layout. Open the preview URL signed out and confirm the draft is unavailable. Publishing updates the selected translation and preserves other translations.
