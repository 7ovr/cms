<p align="center"><img src="https://7ovr.com/apple-icon.png" alt="" width="56" height="56" /></p>
<h1 align="center">7Ovr CMS</h1>
<p align="center">A headless CMS for Next.js sites you build and hand over to clients.</p>
<p align="center"><a href="#how-it-works">How It Works</a> / <a href="#quick-start">Quick Start</a> / <a href="https://app.unpkg.com/@7ovr/cms/files/docs/routing/next-integration.md">Next.js Guide</a> / <a href="https://app.unpkg.com/@7ovr/cms/files/docs/README.md">Documentation</a> / <a href="https://app.unpkg.com/@7ovr/cms/files/LICENSE">MIT</a></p>

## How It Works

**The developer owns the structure.** Build the page layouts in Next.js and define the editable fields in TypeScript. On a services page, for example, you can give the client a heading, description, and image to edit while keeping the route and layout fixed.

**The client owns the content.** In `/admin`, edit those fields, save a draft, preview it on the site, and publish each language when it’s ready. If the site has a blog, the client can also create, edit, unpublish, and trash posts.

## Quick Start

Start with a Next.js 16 App Router site, PostgreSQL, and Node.js 22.18 or later for the setup scripts. The examples use `@/lib/cms` for your site's CMS module and assume `@/*` maps to `./src/*`. Use your project's alias and layout.

```sh
npm i @7ovr/cms
```

In your site's `.env.local`, set `DATABASE_URL` to your PostgreSQL connection string and `SITE_URL` to your site's origin. Run `npx cms-migrate` to create the CMS tables.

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

The route returns 404 until a translation is published. For redirects, a sitemap, and the editor, follow the [Next.js integration guide](https://app.unpkg.com/@7ovr/cms/files/docs/routing/next-integration.md). English then serves at `/` and Polish at `/pl`.

## License

[MIT](https://app.unpkg.com/@7ovr/cms/files/LICENSE). Made by [7Ovr](https://7ovr.com/).
