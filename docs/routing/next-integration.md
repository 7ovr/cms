# Next.js Integration

This guide takes a Next.js site from install to a published, bilingual homepage with a working editor.

You need:

- A Next.js 16 App Router site. Examples assume `@/*` maps to `./src/*` in `tsconfig.json`. If your app lives at the project root, omit `src/` from the file paths and use your site's import alias.
- A PostgreSQL database.
- Node.js 22.18 or later, which runs TypeScript files without a build step.

## 1. Install and Migrate

Install the package with `npm i @7ovr/cms`. To test an unreleased build, run `pnpm install --frozen-lockfile` and `npm pack` in the CMS checkout, then `npm i <path-to-tarball>` in the site.

Set these variables in an untracked `.env.local` or the deployment environment:

| Variable       | Value                                                        |
| -------------- | ------------------------------------------------------------ |
| `DATABASE_URL` | The site's PostgreSQL connection string                      |
| `SITE_URL`     | The site's canonical origin, such as `http://localhost:3000` |

Run `npx cms-migrate` from the site to create the CMS tables.

## 2. Define Content

Create `src/lib/cms.ts`. This server module defines the editable fields and provides public reads and editor handlers.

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

Next.js files import this module as `@/lib/cms`. Node scripts, including the seed script below and `cms-routes`, load it directly, and Node does not read TypeScript path aliases. Keep `src/lib/cms.ts` free of `@/` imports. If it imports other site files, use relative paths ending in `.ts` and enable `allowImportingTsExtensions` in `tsconfig.json`.

## 3. Render Published Pages

Create `src/app/[[...cmsPath]]/page.tsx`. Move the layout and content of `src/app/page.tsx` into this route, then delete that file so the catch-all serves `/`. Next.js generates the `PageProps` type during `next dev`, `next build`, or `next typegen`.

```tsx
import { cms } from "@/lib/cms";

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

`cms.read` accepts route params or a literal pathname. Reads for the same path and model share work within a server render. Missing translations and model mismatches return 404. To serve several models from one route, use `cms.resolve(params)` and switch on `kind` and `model`. List posts with `cms.paths("posts")`. Set `<html lang>` from the resolved locale. [Read Published Content by Path](../publishing/read-by-path.md) / [Host-Rendered Pages](../publishing/host-rendered-pages.md)

Add published redirects and the sitemap:

- `src/proxy.ts`: `export const proxy = cms.proxy;`, or call it from an existing proxy. It follows renamed paths, keeps query strings, and skips `/api`, `/admin`, and `/_next`.
- `src/app/sitemap.ts`: `export default cms.sitemap;` for a CMS-only sitemap.

[Public Path Uniqueness](public-path-uniqueness.md) / [Renamed Slugs](renamed-slugs.md)

## 4. Mount the Editor

Run `npx cms-credentials` once. Save the generated password in a password manager, and set `CMS_ADMIN_PASSWORD_HASH` and `BETTER_AUTH_SECRET` from its output in `.env.local` or the hosting secret store. The editor runs on `SITE_URL` unless `CMS_ORIGIN` names a separate editor origin.

Add these files under `src/app`, importing `cms` from `@/lib/cms` in each handler:

| File                              | Export                                                                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `admin/page.tsx`                  | Render `<Admin />` from `@7ovr/cms/admin` and import `@7ovr/cms/admin.css`. Set `metadata.robots` to `{ index: false, follow: false }`. |
| `api/cms/auth/[...path]/route.ts` | `GET` and `POST` as `cms.authHandler`                                                                                                   |
| `api/cms/edit/route.ts`           | `GET` and `POST` as `cms.adminHandler`                                                                                                  |

Image uploads need storage: a local directory during development or a Vercel Blob store when hosted. [Local Image Storage](../media/local-development.md)

## 5. Publish the First Translation

On a fresh database, create the fixed homepage and its paths with `scripts/seed.mjs`. The script imports the site module by its relative file path with the `.ts` extension, because Node resolves neither `@/` nor extensionless imports.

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

Run it once with `node --env-file=.env.local scripts/seed.mjs`, or with `node scripts/seed.mjs` when `DATABASE_URL` is already set. If the site's `package.json` has no `"type": "module"`, Node warns that it reparsed `cms.ts` as an ES module. The warning is harmless.

Sign in at `/admin`, open the homepage, and confirm **Publish** in each language. English goes live at `/` and Polish at `/pl`. Check their canonicals, language alternates, and the sitemap.

Editors use **Save** for drafts. To show drafts in the real layout, wire up the preview route. [Page Preview](../publishing/page-preview.md)

## Name Pages in the Editor

The editor labels pages by title. Use `<Admin pageNames="path" />` to label them by path instead, such as **Work / Ferrow** for `/work/ferrow`. For custom names, a client component can pass `pageNames({ model, path, locale })` and return `undefined` to keep the default. The collection uses the interface language and the document uses its editing language. Posts always use their article titles.
