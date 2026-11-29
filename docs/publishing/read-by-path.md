# Read Published Content by Path

Import `read` from `@7ovr/cms` in server code. Pass a public pathname and an options object containing the site's store and canonical origin. The default lookup covers published pages and posts. Supply an existing route index as `routes` to reuse a filtered or request-cached index.

A successful read returns status 200, the entry ID, locale, locale-relative path, merged published content, and SEO alternates. Redirects return status 307 or 308 and their location. A missing translation returns status 404. The host handles HTTP responses and renders its own field types.

Pass a qualified model name such as `model: "pages.homepage"` for typed fields inferred from the store's configuration. Required fields have their declared value types. Optional fields can be undefined. The snapshot query checks the owning collection and model. A published URL owned by another model returns 404. Model-aware reads validate the saved values against the current field definitions. After a breaking schema change, migrate or republish affected content before serving it with the new model.

For pages with several images, pass their IDs to `store.readMediaByIds(ids)`. It returns available media in a single query. Match records by ID. An empty list skips the query.

Verify by publishing two translations, reading each canonical URL, and comparing its title, locale and alternate links. Saving a private draft must preserve the public result.
