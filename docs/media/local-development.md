# Local Image Storage

On loopback, set `CMS_LOCAL_MEDIA_DIRECTORY` to a persistent directory and mount `cms.readLocalMedia(id)` as GET at `/api/cms/media/[id]`. With `openEditor`, pass `localMediaDirectory` and use `editor.readLocalMedia(id)`.

For hosted uploads, set `BLOB_READ_WRITE_TOKEN` for a public Vercel Blob store. Provider changes affect new uploads. Keep the previous store available for existing images. [Image Uploads](image-uploads.md)

## Acceptance Test

Upload an image, save it to a draft, and open the preview. Publish it and check the public page. Restart the server and verify the image still loads with an immutable cache header.
