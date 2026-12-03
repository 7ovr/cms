# Page Preview

Pass a same-origin `previewPath` to `<Admin />`. The editor adds `entryId` and `locale` query parameters. In the Next.js server page, call `await cms.preview({ entryId, locale })` and render the site's component for the returned `kind` and `model`.

Preview reads the saved draft, including incomplete fields. Missing drafts and unauthorized requests invoke Next.js `notFound()`. Serve dynamically with private, no-store caching, same-origin framing, and `noindex`.

## Acceptance Test

Save a draft headline and image and check both in the site's preview layout. Open the preview URL signed out and verify the draft is unavailable.
