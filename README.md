<p align="center"><img src="https://7ovr.com/apple-icon.png" alt="" width="56" height="56" /></p>
<h1 align="center">7Ovr CMS</h1>
<p align="center">A headless CMS for Next.js sites you build and hand over to clients.</p>
<p align="center"><a href="#how-it-works">How It Works</a> / <a href="#quick-start">Quick Start</a> / <a href="docs/routing/next-integration.md">Next.js Guide</a> / <a href="docs/README.md">Documentation</a> / <a href="LICENSE">MIT License</a></p>

## How It Works

**The developer owns the structure.** Build the page layouts in Next.js and define the editable fields in TypeScript. On a services page, for example, you can give the client a heading, description, and image to edit while keeping the route and layout fixed.

**The client owns the content.** In `/admin`, edit those fields, save a draft, preview it on the site, and publish each language when it’s ready. If the site has a blog, the client can also create, edit, unpublish, and trash posts.

## Quick Start

Start with a Next.js 16 App Router site and PostgreSQL. The examples use `@/lib/cms` for your site's CMS module and assume `@/*` maps to `./src/*`. Use your project's alias and layout.

```sh
npm i @7ovr/cms
```

Before the first public release, install the [local tarball](docs/routing/next-integration.md#1-install-and-migrate). In the site's untracked `.env.local`, set `DATABASE_URL` to the PostgreSQL connection string and `SITE_URL` to the site's origin, such as `http://localhost:3000`. Run `npx cms-migrate` to create the CMS tables.

### Configure Content

Define the fields clients can edit in `src/lib/cms.ts`. This homepage has a required heading and an optional search title in English and Polish.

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

Keep this file free of `@/` imports. Node scripts such as the seed script and `cms-routes` load it directly, and Node does not read TypeScript path aliases.

### Render a Published Page

Serve public pages from `src/app/[[...cmsPath]]/page.tsx`. If the site has `src/app/page.tsx`, move its UI into this route and delete it so only one route handles `/`.

```tsx
import { cms } from "@/lib/cms";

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

The route returns 404 until a translation is published. To go live, [mount the editor and publish the first translation](docs/routing/next-integration.md#4-mount-the-editor). English then serves at `/` and Polish at `/pl`.

The guide also ships with the package at `node_modules/@7ovr/cms/docs/routing/next-integration.md`.

## Work on the CMS

Use Node.js 26 and pnpm. After `pnpm install`, run `pnpm hooks:install` and `pnpm test`. Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database to include the database tests. To try an unreleased build in a site, run `npm pack` here and `npm i <path-to-tarball>` in the site.

[Contributor Docs](docs/README.md#work-on-the-cms) / [Publish to npm](docs/distribution/package-visibility.md)

## License

The CMS uses the [MIT License](LICENSE). The bundled Geist fonts use the [SIL Open Font License](fonts/license.txt).
