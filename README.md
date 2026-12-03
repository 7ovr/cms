<p align="center"><img src="https://7ovr.com/apple-icon.png" alt="" width="56" height="56" /></p>
<h1 align="center">7Ovr CMS</h1>
<p align="center">A headless CMS for Next.js sites.</p>

You define the pages, routes, and fields in TypeScript. Your clients edit copy, replace images, manage posts, and publish each language when it’s ready.

## Configure the Site

Start with a Next.js 16 App Router site and PostgreSQL. Install the public release with `npm i @7ovr/cms`, or install a local build with `npm i <path-to-tarball>`.

In the site's untracked `.env.local`, set `DATABASE_URL` to the PostgreSQL connection string and `SITE_URL` to the site's origin, such as `http://localhost:3000`. Run `npx cms-migrate` to create the CMS tables.

Define the fields clients can edit in **`src/lib/cms.ts`**. This homepage has a heading and an optional search title in English and Polish.

```ts
import { createCms } from "@7ovr/cms/next";

export const cms = createCms({
  locales: ["en", "pl"],
  defaultLocale: "en",
  pages: {
    home: {
      title: { type: "text", localized: true, required: true },
      seoTitle: { type: "text", localized: true },
    },
  },
});
```

## Render a Published Page

Use **`src/app/[[...cmsPath]]/page.tsx`** for the public route. If you already have `src/app/page.tsx`, move its UI into this route so only one page handles `/`.

```tsx
import { cms } from "../../lib/cms";

type Props = PageProps<"/[[...cmsPath]]">;

export const generateStaticParams = cms.staticParams;

export async function generateMetadata({ params }: Props) {
  const { content, alternates } = await cms.read(params, "pages", "home");
  return { title: content.seoTitle || content.title, alternates };
}

export default async function Page({ params }: Props) {
  const { content } = await cms.read(params, "pages", "home");
  return <h1>{content.title}</h1>;
}
```

**Make it live.** The route returns a 404 until its translation is published. Follow the [first publication walkthrough](docs/routing/next-integration.md#publish-the-first-translation) to generate editor credentials, mount the admin routes, and seed the homepage. In `/admin`, publish English at `/` and Polish at `/pl`.

The full walkthrough also ships at `node_modules/@7ovr/cms/docs/routing/next-integration.md`.

## Work on the Package

Use Node.js 26 and pnpm. After installing dependencies, run `pnpm hooks:install` and `pnpm test`. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database for the database tests.

[Documentation](docs/README.md) / [Publish to npm](docs/distribution/package-visibility.md)

The CMS uses the [MIT License](LICENSE). The bundled Geist fonts use the [SIL Open Font License](fonts/license.txt).
