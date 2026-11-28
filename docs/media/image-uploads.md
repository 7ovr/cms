# Image Uploads

## Rule

An authenticated editor can upload a still JPEG, PNG, or WebP of up to 3 MiB and 16 million pixels. The server decodes the image and saves a WebP with a new immutable pathname in a public Vercel Blob store. Anyone with the URL can view it as soon as the upload completes. PostgreSQL records the file's ID, URL, dimensions, and encoded size. Only completed uploads can be published.

## Acceptance Test

Upload a PNG and verify the stored bytes decode as WebP. Reject oversized and invalid inputs before writing to Blob. Publishing a reference to an unknown or incomplete upload fails and preserves the current publication.
