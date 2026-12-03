# Next.js Integration

## Configure the Site

In your Next.js 16 App Router site, install the public release with `npm i @7ovr/cms`. For an unreleased build, run `pnpm install --frozen-lockfile` and `npm pack` in the CMS checkout, then `npm i <path-to-tarball>` in the site.

In an untracked `.env.local` or the deployment environment, set `DATABASE_URL` to the site's PostgreSQL connection string and `SITE_URL` to its canonical origin, such as `http://localhost:3000`. Run `npx cms-migrate` from the site.

Create `src/lib/cms.ts`. This server module defines the site's fields and provides public reads and editor handlers.

```ts
import { createCms } from "@7ovr/cms/next";

export const cms = createCms({
  locales: ["en", "pl"],
  defaultLocale: "en",
  pages: {
    home: {
      title: { type: "text", localized: true, required: true },
      seoTitle: { type: "text", localized: true },
      seoDescription: { type: "text", localized: true },
    },
  },
});
```

## Render a Published Page

Create `src/app/[[...cmsPath]]/page.tsx`. Move the existing `src/app/page.tsx` layout and content into this route before removing that route file so the catch-all can serve `/`. Next.js generates `PageProps` during `next dev`, `next build`, or `next typegen`.

```tsx
import { cms } from "../../lib/cms";

type Props = PageProps<"/[[...cmsPath]]">;

export const generateStaticParams = cms.staticParams;

export async function generateMetadata({ params }: Props) {
  const { content, alternates } = await cms.read(params, "pages", "home");
  return {
    title: content.seoTitle || content.title,
    description: content.seoDescription,
    alternates,
  };
}

export default async function Page({ params }: Props) {
  const { content } = await cms.read(params, "pages", "home");
  return <h1>{content.title}</h1>;
}
```

`cms.read` accepts route params or a literal URL pathname. Reads for the same path and model share work within a server render. Missing translations and model mismatches return 404. Use `cms.resolve(params)` to dispatch multiple models by `kind` and `model`, and `cms.paths("posts")` for blog listings. Set `<html lang>` from the resolved locale. [Read Published Content by Path](../publishing/read-by-path.md)

Export `cms.proxy` as `proxy` from `src/proxy.ts`, or compose it with an existing proxy. It handles published redirects and preserves query strings. In `src/app/sitemap.ts`, export `cms.sitemap` as the default for a CMS-only sitemap. [Public Path Uniqueness](public-path-uniqueness.md) / [Host-Rendered Pages](../publishing/host-rendered-pages.md)

## Publish the First Translation

Run `npx cms-credentials` once. Save the generated password in a password manager and set `CMS_ADMIN_PASSWORD_HASH` and `BETTER_AUTH_SECRET` from its output. Use an untracked `.env.local` or the hosting secret store. The editor uses `SITE_URL` unless `CMS_ORIGIN` specifies a separate editor origin. [Local Image Storage](../media/local-development.md)

Mount these files under `src/app`. Import `cms` from your server module in each handler.

| File                              | Export                                                                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `admin/page.tsx`                  | Render `<Admin />` from `@7ovr/cms/admin` and import `@7ovr/cms/admin.css`. Set `metadata.robots` to `{ index: false, follow: false }`. |
| `api/cms/auth/[...path]/route.ts` | `GET` and `POST` as `cms.authHandler`                                                                                                   |
| `api/cms/edit/route.ts`           | `GET` and `POST` as `cms.adminHandler`                                                                                                  |

On a fresh database, create the fixed homepage and set its paths in `scripts/seed.mjs`. Run it once with `node --env-file=.env.local scripts/seed.mjs`, or run `node scripts/seed.mjs` with `DATABASE_URL` already set.

```js
import { openStore } from "@7ovr/cms/postgres";
import { cms } from "../src/lib/cms.ts";

const store = openStore(cms.config, process.env.DATABASE_URL);
try {
  const entryId = await store.createEntry("pages", "home");
  for (const [locale, title] of [
    ["en", "Home"],
    ["pl", "Strona główna"],
  ]) {
    await store.saveDraft({ entryId, locale }, 0, { path: "/", content: { title } });
  }
} finally {
  await store.close();
}
```

Sign in at `/admin`, open the homepage, and confirm **Publish** in each language. English goes live at `/` and Polish at `/pl`. Check their canonicals, language alternates, and sitemap. Use **Save** for drafts and wire the site preview to display them in the real layout. [Page Preview](../publishing/page-preview.md)

Use `<Admin pageNames="path" />` to label pages by path, such as **Work / Ferrow** for `/work/ferrow`. For custom names, a client wrapper can pass `pageNames({ model, path, locale })` and return `undefined` for the default. The collection uses the interface language and the document uses its editing language. Posts use article titles.
