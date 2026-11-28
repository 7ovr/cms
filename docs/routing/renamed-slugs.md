# Renamed Slugs

## Rule

Publishing a translation at a new URL saves its previous public URL in the same transaction. Requests to a previous URL receive a 308 redirect directly to the translation's current URL. Publishing another translation at that address transfers ownership. Each sitemap and language alternate uses the current published URL.

## Acceptance Test

Rename a published translation twice. Request each previous URL and verify a single redirect to the latest URL. Publish a different translation at the first address. Verify that the address serves the new owner and follows that owner on a subsequent rename.
