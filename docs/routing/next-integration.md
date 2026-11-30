# Next.js Integration

## Configure the Site

1. Install the CMS package in a Next.js App Router project. During local package development, run `pnpm pack` in the CMS checkout and `pnpm add <path-to-tarball>` in the site.
2. Set `DATABASE_URL` to the site's PostgreSQL connection string and `SITE_URL` to its public origin, for example `http://localhost:3000` in development. Run `pnpm exec cms-migrate` from the site directory. The CLI accepts the shell environment or a local environment file.
3. Export a server-side `cms` instance from `src/lib/cms.ts`. The same instance provides public reads, sitemap generation, and editor handlers.

```ts
import { createCms } from "@7ovr/cms/next";

export const cms = createCms({
  locales: ["en", "pl"],
  defaultLocale: "en",
  pages: {
    homepage: {
      title: { type: "text", localized: true, required: true },
      seoTitle: { type: "text", localized: true },
      seoDescription: { type: "text", localized: true },
    },
  },
});
```

Add the alias alongside the site's existing paths in `tsconfig.json`. A standalone Node script such as `scripts/seed.mjs` can import `../src/lib/cms.ts` directly.

```json
{
  "compilerOptions": {
    "paths": {
      "@lib/cms": ["./src/lib/cms.ts"]
    }
  }
}
```

## Render a Published Page

Create `src/app/[[...cmsPath]]/page.tsx`. Next.js generates the global `PageProps` type during `next dev`, `next build`, or `next typegen`.

```tsx
import { cms } from "@lib/cms";

type Props = PageProps<"/[[...cmsPath]]">;

export const generateStaticParams = cms.staticParams;

export async function generateMetadata({ params }: Props) {
  const { content, alternates } = await cms.read(params, "pages", "homepage");
  return {
    title: content.seoTitle || content.title,
    description: content.seoDescription,
    alternates,
  };
}

export default async function Page({ params }: Props) {
  const { content } = await cms.read(params, "pages", "homepage");
  return <h1>{content.title}</h1>;
}
```

The route params select the public URL and translation. The collection and model select the expected fields. The adapter shares reads of the same pathname and model within a server render, including reads from `generateMetadata`. You can also pass a literal pathname, such as `cms.read("/pl", "pages", "homepage")`.

For several models sharing the catch-all route, call `cms.resolve(params)` and switch on its `kind` and `model` to render your own components. Use `cms.paths("posts")` for a blog listing. For a page served by a Next.js route, define it under pages and list its name in hostPages. [Host-Rendered Pages](../publishing/host-rendered-pages.md)

Mount the publication proxy alongside the app in `src/proxy.ts`. If the site already has a proxy, compose its logic with the CMS redirect check. [Route Configuration Changes](configuration-changes.md)

```ts
import { cms } from "@lib/cms";

export const proxy = cms.proxy;
```

## Publish the First Translation

Set `CMS_ADMIN_PASSWORD_HASH` and `BETTER_AUTH_SECRET`. The editor uses `SITE_URL` unless you supply a separate `CMS_ORIGIN`. Run `pnpm exec cms-credentials` once to generate the editor password, its hash, and a session secret. Keep the password in a password manager and the two environment assignments in your hosting settings or untracked `.env.local`. For image uploads, set `CMS_LOCAL_MEDIA_DIRECTORY=.cms-media` on localhost or `BLOB_READ_WRITE_TOKEN` for hosted storage. When using local files, mount `cms.readLocalMedia(id)` as GET at `/api/cms/media/[id]`. [Local Image Storage](../media/local-development.md)

Mount these files under `src/app`. Both route handlers import the same `cms` from `@lib/cms`.

| File                              | Contents                                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| `admin/page.tsx`                  | A page that imports `@7ovr/cms/admin.css` and renders `<Admin />` from `@7ovr/cms/admin`. |
| `api/cms/auth/[...path]/route.ts` | `export const GET = cms.authHandler;` and `export const POST = cms.authHandler;`          |
| `api/cms/edit/route.ts`           | `export const GET = cms.adminHandler;` and `export const POST = cms.adminHandler;`        |

Export `metadata` with `robots: { index: false, follow: false }` from the admin server page or its layout. Set `<html lang>` to the resolved language in the public layout. To preview the saved draft in the site's real components, pass a host preview path to `<Admin>` and mount its server page. [Page Preview](../publishing/page-preview.md)

Use `<Admin pageNames="path" />` for short page names throughout the editor. The default-language path `/services` appears as **Services** and `/work/ferrow` appears as **Work / Ferrow**. Posts use their article titles.

A client wrapper can pass a `pageNames({ model, path, locale })` function for custom names. The collection uses the interface language and an open document uses its editing language. Return `undefined` to use the usual document name.

Create a homepage entry, set its English path to `/`, and publish it. On the same entry, select Polish, set its path to `/`, and publish the translation. This configuration serves English at `/` and Polish at `/pl`. Each page's metadata includes its own canonical URL and the published language alternatives.

A missing translation or a URL owned by a different model produces a 404. Publishing refreshes the root layout and sitemap. To serve a CMS-only sitemap, export `cms.sitemap` as the default from `app/sitemap.ts`.
