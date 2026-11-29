# CMS

A headless CMS for Next.js websites.

[Release Specifications](spec/README.md) / [Behavioral Rules](docs/README.md)

## Content and Routing

Run `pnpm exec cms-credentials` to generate a shared editor password and the two server environment values. Set `DATABASE_URL` and `SITE_URL`, then run `pnpm exec cms-migrate`. A text-only site can start editing immediately after the admin and API routes are mounted.

For Next.js App Router sites, define the fields in `src/lib/cms.ts`.

```ts
import { createCms } from "@7ovr/cms/next";

export const cms = createCms({
  locales: ["en", "pl"],
  defaultLocale: "en",
  pages: { homepage: { title: { type: "text", localized: true, required: true } } },
});
```

Map `@lib/cms` to `["./src/lib/cms.ts"]` in the site's `tsconfig.json` under `compilerOptions.paths`. Render the published translation in `app/[[...cmsPath]]/page.tsx`.

```tsx
import { cms } from "@lib/cms";

export const generateStaticParams = cms.staticParams;

export default async function Page({ params }: PageProps<"/[[...cmsPath]]">) {
  const { content } = await cms.read(params, "pages", "homepage");
  return <h1>{content.title}</h1>;
}
```

Choosing `pages` narrows autocomplete to the site's page models. Choosing `homepage` gives `content.title` the type `string`. Publish each translation in the editor to make its URL available. See the setup and metadata example in [Next.js Integration](docs/routing/next-integration.md).

Server components can read published pages and posts by public pathname:

```ts
import { read } from "@7ovr/cms";

const result = await read("/pl", { store, origin: "https://example.com", model: "pages.homepage" });
if (result.status === 200) {
  const { content, locale, alternates } = result;
}
```

Handle 404 and redirect results in your host framework. [Read Published Content by Path](docs/publishing/read-by-path.md)

Group fields in the editor with an optional section label, for example `title: { type: "text", localized: true, section: "Hero" }`. Section labels belong to the site configuration. You can reorganize the editor without migrating stored content. [Field Sections](docs/admin/field-sections.md)

`defineConfig` accepts a site's locales, default locale, prefix policy, and named page and post definitions. Each definition is a map of text, number, or image fields. Fields can be required for publication and can hold either shared or localized values. Use `ContentValues<typeof fields>` to infer the combined published value type.

`validateContent(fields, scope, values, mode)` checks one shared or localized snapshot. Drafts can omit required fields. Publishing checks required fields in the selected scope.

`createRouteIndex(config, publishedRoutes)` takes published translations with an entry ID, locale, and locale-relative pathname. Include any blog base in the pathname. Pass kit-owned path prefixes through `reservedPaths`. The index exposes canonical paths and resolves incoming pathnames to content, a redirect, or a 404.

## Development

Mount `cms.proxy` at the request boundary to redirect previous slugs and normalize locale URLs before Next.js serves a cached page. Query strings survive redirects. Run `pnpm exec cms-routes src/lib/cms.ts` to check a proposed locale configuration against existing publications before deployment. [Route Configuration Changes](docs/routing/configuration-changes.md)

Use `(await store.publishedRoutes()).seo(origin)` with the site's canonical origin, for example `https://example.pl`. Pass `seo.forPath(publicPath)` as Next.js metadata's `alternates` on a published page and return `seo.sitemap()` from `app/sitemap.js`. Read titles and descriptions from the published translation. Use `store.publishedRoutes("posts")` to build a blog listing.

The Next.js fixture invalidates the root layout and sitemap after a successful publish. This refreshes cached pages, including old slugs and other languages' alternate links, on their next visit. This site-wide policy favors simplicity for small sites.

### PostgreSQL

Use a dedicated PostgreSQL database for each site. Set `DATABASE_URL` in the deployment environment and run `pnpm exec cms-migrate` from the consuming project. Before the first production deployment the package has a single editable baseline. Reset and reseed the development database after changing that SQL file. Rerunning it preserves existing entries and history.

Server code can import `openStore(config, url)` from `@7ovr/cms/postgres`. Reuse the store across requests. Create an entry against a named page or post definition, then use its ID and a locale to select a translation. A null locale selects shared fields.

- `saveDraft(scope, expectedRevision, snapshot)` accepts a complete scoped snapshot of content and its locale-relative path. Supply revision zero for a new scope and a null path for shared fields.
- `publish(scope, expectedRevision)` validates the draft and records an immutable publication. A stale revision raises `RevisionConflict`. Both operations return the new revision.
- `readPublished(scope)` merges the live shared fields with the published translation. `publishedRoutes()` indexes published translation paths.
- `readDraft(scope)`, `history(scope)`, and `restoreDraft(scope, expectedRevision, publicationRevision)` support editor workflows. Call these from trusted server code. Restoring changes only the draft.

Set `CMS_TEST_DATABASE_URL` to a disposable PostgreSQL database to run the integration tests with `pnpm test`. The editor test creates its own temporary schema and exercises the Blob SDK against a local HTTP fixture. CI supplies a fresh database.

### Editor Backend

The admin uses shadcn/ui components from the Base UI `base-nova` preset. Import the packaged stylesheet to style the editor, including its menus and dialogs. [Admin Component Library](docs/admin/component-library.md)

Use `<Admin previewPath="/cms-preview" />` to preview a saved translation with the host's real page component. For local uploads, pass a persistent directory to the editor and mount its local media reader. [Page Preview](docs/publishing/page-preview.md) / [Local Image Storage](docs/media/local-development.md)

Mount the React admin at `app/admin/page.jsx`:

```jsx
"use client";
import { Admin } from "@7ovr/cms/admin";
import "@7ovr/cms/admin.css";

export default function AdminPage() {
  return <Admin defaultLanguage="pl" brand={{ name: "Tall Order", logoSrc: "/icon.svg" }} />;
}
```

The optional `defaultLanguage` prop accepts `"en"` (default) or `"pl"`. Editors can switch the interface language on sign-in or in the sidebar. The content language and publishing target are selected independently. Site-defined field labels and help text come from your schema.

In `app/api/cms/edit/route.ts`, export your server-side `editor.adminHandler` as both `GET` and `POST`. Mount the auth handler as described below. Supply an `onPublished` callback to `openEditor` to refresh the site's pages and sitemap after publication. The React 19 admin uses the current site's shared-password session for every private operation. [Next.js Integration](docs/routing/next-integration.md)

The sidebar lists the configured collections. Lists include empty entries, drafts, and translations. Open a document, choose its language, and save changes as a draft. Preview displays the saved field values. Publish updates the selected scope. Versions can be restored to a new draft. A stale revision returns HTTP 409. The editor can review overlapping changes before saving against the latest draft.

Run the migrations, then create one editor instance in a server-only module. The host reads the settings from its deployment environment. Generate the password hash once with `await hashEditorPassword(password)` from `@7ovr/cms/editor` and generate a separate random session secret of at least 32 characters.

```ts
import "server-only";
import { openEditor } from "@7ovr/cms/editor";
import { cms } from "@lib/cms";

export const editor = openEditor(cms.config, {
  databaseUrl: process.env.DATABASE_URL!,
  origin: process.env.CMS_ORIGIN!,
  passwordHash: process.env.CMS_ADMIN_PASSWORD_HASH!,
  secret: process.env.BETTER_AUTH_SECRET!,
  blobToken: process.env.BLOB_READ_WRITE_TOKEN!,
});
```

Set `CMS_ORIGIN` to the canonical site origin such as `https://example.pl`. Mount `editor.authHandler` as the GET and POST handler at `app/api/cms/auth/[...path]/route.ts` in the Node.js runtime. Send a JSON object with a `password` field to `POST /api/cms/auth/password`. Use `GET /api/cms/auth/get-session` to check the session and `POST /api/cms/auth/sign-out` to end it.

Pass the original request to each editor operation. Use GET for draft, preview, and history reads, and POST for changes. `readPreview(request, scope)` combines the current shared draft and translation draft in one database read. Set `Cache-Control: private, no-store` on draft, preview, and history responses. Map `EditorAccessError.status` to the HTTP response. Use the authenticated editor for browser-facing operations and `store.readPublished` for public pages.

Send image bytes as the POST body to a handler that calls `editor.uploadImage(request)`. The result includes the media ID, public URL, width, and height. Define a localized image field to give each language its own alt text. Save `{ id, alt }` with the entry, or `{ id, alt: "", decorative: true }` for decorative images. Resolve the ID with `store.readMedia(id)` when rendering.

### Local Checks

CI also installs the tarball in a temporary copy of `fixtures/next-site` and runs `node --test site.test.mjs` there with `CMS_TEST_DATABASE_URL` set. This builds and starts a production Next.js app, signs in over HTTP, saves a draft, and checks the public HTML before and after publication. The local fixture uses a canonical `http://localhost` origin to match the URL that Next.js passes to route handlers.

Use Node.js 26 and pnpm. CI uses pnpm 12.5.1.

```sh
pnpm install --frozen-lockfile
pnpm hooks:install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

Run `pnpm format` to apply formatting. Run `npm pack` to build the package and inspect the tarball intended for consumers.
