# Read Published Content by Path

On the server, import `read` from `@7ovr/cms` and call `read(pathname, { store, origin })`. It searches published pages and posts. Pass `routes` to reuse an existing route index.

| Status     | Result                                                                               |
| ---------- | ------------------------------------------------------------------------------------ |
| 200        | Entry ID, locale, locale-relative path, merged published content, and SEO alternates |
| 307 or 308 | Redirect location                                                                    |
| 404        | No matching publication                                                              |

Pass `model: "pages.homepage"` for typed content. A URL owned by another model returns 404. Model-aware reads validate stored values against the current field definitions. Migrate or republish affected content before deploying breaking schema changes.

For images, call `store.readMediaByIds(ids)` and match results by ID. The store skips the query for an empty list.

To verify, publish two translations and read both canonical URLs. Compare the content, locale, and alternates, then save a draft and confirm the public read stays the same.
