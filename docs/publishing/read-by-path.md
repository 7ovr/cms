# Read Published Content by Path

## In a Next.js route

Use the `cms` instance you created for your site. With the homepage model from the [integration guide](../routing/next-integration.md), read a published translation by its public path:

```ts
const { content, locale, alternates } = await cms.read("/pl", "pages", "home");
```

In an App Router page, pass `params` in place of `"/pl"` to read the requested URL. The helper handles redirects and missing pages through Next.js. If the route serves several models, use `cms.resolve(params)` and choose the page component by `kind` and `model`.

## With a store

For direct access to the response status, import `read` from `@7ovr/cms` and call `read(pathname, { store, origin })` on the server. Pass `routes` to reuse an existing route index.

| Status     | Result                                                                               |
| ---------- | ------------------------------------------------------------------------------------ |
| 200        | Entry ID, locale, locale-relative path, merged published content, and SEO alternates |
| 307 or 308 | Redirect location                                                                    |
| 404        | No matching publication                                                              |

Pass `model: "pages.home"` for typed homepage content. A URL owned by another model returns 404. Model-aware reads validate stored values against the current field definitions. Migrate or republish affected content before deploying breaking schema changes.

For images, call `store.readMediaByIds(ids)` and match results by ID. The store skips the query for an empty list.

To verify, publish two translations and read both canonical URLs. Compare the content, locale, and alternates, then save a draft and confirm the public read stays the same.
