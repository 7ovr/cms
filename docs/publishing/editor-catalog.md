# Editor Catalog

The signed-in collection list includes unpublished pages and posts. Its catalog response includes draft and live revisions for each language. The Posts table uses them to show an overall publication status. Catalog and draft responses are private and uncached.

## Acceptance Test

Save a Polish post draft and check its public URL returns 404. Publish it, then edit and save both languages. In the catalog response, Polish has a newer draft revision than its live revision and English has only a draft revision. A signed-out catalog request returns 401.
