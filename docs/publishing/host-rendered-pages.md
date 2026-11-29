# Host-Rendered Pages

Define the model in pages and add its name to hostPages when the application owns the route. Editors create and edit it under Pages. Each host-rendered model has one document with shared fields and independent translations.

```ts
hostPages: ["notFound"],
pages: {
  notFound: {
    heading: { type: "text", localized: true, required: true },
    homeLinkLabel: { type: "text", localized: true },
  },
}
```

Once a translation is published, `await cms.readHostPage("notFound", locale)` returns its typed content. An unpublished translation returns null. A localized 404 component gets the locale from its host routing integration and supplies its own fallback copy. Host-rendered pages have no CMS-managed pathname or sitemap entry.

For an App Router site that needs a translated 404 in the first HTML response, configure `cms.proxy(request, { onMissing })`. The handler can rewrite a missing CMS URL to the site's own localized error page with HTTP status 404. Reserve that internal route and all host-owned page and asset prefixes in the site configuration. Render the published page content in the error page, set the document language, and mark it `noindex`.

## Acceptance Test

Publish Polish copy and leave English in draft. Read both locales and check that only Polish returns content. Withdraw Polish and check that its draft and history remain available to the editor.
