# Local image storage

Set `localMediaDirectory` on the editor for a site served on loopback. Mount `editor.readLocalMedia(id)` as GET at `/api/cms/media/[id]`. Uploads use the same authenticated endpoint, WebP conversion, PostgreSQL metadata and localized alt text as Vercel Blob. The directory contains the image bytes and must persist between restarts. Uploaded images are public to anyone with their URL.

For hosted storage, pass a Vercel Blob read-write token instead. Switching providers selects the destination for new uploads. Keep the original store available for media referenced by publications and history.

## Acceptance test

Upload an image in a signed-in session, save it to one translation and view the draft. Check that the public page changes after publishing. Retrieve the same WebP after restarting the server and verify its immutable cache header.
