# Editor Catalog

## Rule

An authenticated editor can find pages and posts from the collection list, including entries that have never been published. Report each configured translation as empty, draft, published, or changed since publication. Keep the catalog and draft responses private and uncached.

## Acceptance Test

Sign in, create a post, save a Polish draft, and verify the public URL still returns 404. Publish it, restore it as a draft, and save an English translation. The collection list shows Polish as changed and English as draft. A signed-out request to the same catalog returns 401.
