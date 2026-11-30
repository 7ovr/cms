# CMS backbone (v0.0.1)

## Outcome and boundaries

The admin uses shadcn/ui with the kits' `base-nova` preset and ships its own compiled stylesheet. [Admin Component Library](../../docs/admin/component-library.md)

A kit developer can install @7ovr/cms, define editable pages and blog posts, and serve published content in Next.js. The packaged React admin uses the protected editor API to discover documents, edit, preview, upload, publish, and restore content without a site deployment.

Develop the package first. Use a separate copy of an existing kit for integration after the backbone works. Easy CMS and Payload are architectural references. Defer hosted 7ovr accounts, multiple editor roles, additional storage adapters, and Astro integration.

## Package and configuration

Use a single TypeScript ESM package at the repository root. Keep schema definitions independent of Next.js. Expose server-only reads and writes separately from the Next.js helpers. The private source repository is 7ovr/cms. The intended public npm name is @7ovr/cms. Confirm npm scope access and choose distribution terms before publishing.

Each site's config declares content fields, shared or localized values, supported locale codes, the default locale, and whether it has a URL prefix. Accept one or more unique locales and require the default to belong to the set. With an unprefixed default, its homepage owns /. With all locales prefixed, / temporarily redirects to the default. Support localized slugs and one canonical path per published translation. Check reserved paths, kit routes, and locale-prefix collisions before rollout. Adding a locale preserves existing URLs when there is no collision. Changing the root language requires a reviewed URL migration and redirects. Withdrawing a locale preserves stored content.

## Data and publishing

Define host-rendered pages under pages and list their names in hostPages. They share the Pages collection and publishing workflow. Next.js owns their URLs. A custom 404 reads its published translation with cms.readHostPage(name, locale).

Use standard PostgreSQL with Neon as the first production provider. Edit one SQL baseline during development and reset the development database when it changes. Freeze the baseline at the first production deployment and append numbered migrations from then on. Give entries stable IDs and store draft values and live snapshot references by entry and scope (shared fields or locale). Use typed application validation for kit-defined fields. Drafts may be incomplete. Validate required fields and path uniqueness on publication.

Save and publish against an expected revision. Return a conflict for stale edits. In one transaction record the immutable published snapshot, change the live pointer and update affected routes. Restoring a snapshot creates a draft in the same scope. A translation is public only after its locale has been published and any required shared values exist. Entries without shared fields can publish directly. Keep unfinished translations private. History records what changed and when; the shared identity cannot identify individual people.

## Editing, media, and delivery

The host sets CMS_ADMIN_PASSWORD_HASH and BETTER_AUTH_SECRET. Implement a Better Auth shared-password endpoint with one internal editor identity, expiring sessions, shared rate limiting, and origin checks. Authorize each protected operation on the server. Limit exposed auth endpoints. Verify revocation with two browsers, including cookie-cache behavior and access to old deployment URLs after credential rotation. Use isolated credentials and data in preview environments.

Store uploaded images in Vercel Blob, stable file references and metadata in Postgres, and alt text per locale. Authorize upload requests and validate the files linked to content. Preserve files referenced by history. Support localized page and post titles, slugs, summaries, body content, cover images, and SEO fields. Markdown is the proposed initial blog body format. Render with a safe Markdown configuration.

The host app mounts thin Next.js route handlers. Public reads return published content only. Supply helpers for canonical URLs, language alternates, and the sitemap. Invalidate affected pages, listings, alternates, sitemap and old/new slugs after a successful commit. Report refresh failures and allow retry. Preview reads require authorization and bypass public caches.

## Build sequence and acceptance

1. **Foundation.** Set up TypeScript, Oxlint, Oxfmt and Lefthook. Include Markdown in formatting. Hooks check staged files without rewriting them; CI checks the full repo. Pack the ESM build and declarations and verify import and type checking in a clean consumer.
2. **Content model and routes.** Implement schema validation, page and post definitions, shared/localized fields and configurable routing. Test one locale, several locales with a non-Polish default, both prefix modes, missing translations and route collisions.
3. **Persistence and history.** Test migrations on real Postgres. Exercise save, publish and restore, rollback on failure, independent translations and stale-write conflicts. Verify a repeated migration with the same baseline preserves content.
4. **Protected editing and media.** Implement session, preview, write and upload contracts. Test sign-out, rotation, unauthorized operations and restoring a prior image.
5. **Next.js integration.** Install a packed build in a test consumer, mount handlers and verify a production build. Publish an edited slug and check both paths, blog listing, sitemap and localized metadata.
6. **Real kit and delivery.** Integrate a separate kit copy. Seed existing content without overwriting later edits. From a clean checkout verify configuration, migrations and persisted data using the hosting manager's credentials. Document install, rotation, backup and restore of database and files. Verify editor validation errors, conflicts and session behavior in the kit.

## Release checkpoint

As of November 30, 2026, the packed consumer and production Next.js browser checks pass. The copied Tall Order kit is the real-site acceptance target. All 21 public documents have English and Polish publications with reciprocal language links. The custom 404 also has copy in both languages. The admin uses short localized names for pages and case studies. A production browser test edits, previews, and publishes the translation and checks the English article, language links, canonical URL, sitemap, and localized journal 404.

Work, the six case studies, Services, Approach, Studio, Contact, Privacy, and Terms complete the migration of the original English routes. An isolated production test changes each of these 13 headings, reads the private preview, publishes, and verifies the heading at the original canonical URL. The signed-out route and private preview share the same templates. The sitemap uses published routes, and generated share images read the published document. The contact form retains the original kit?s presentation-only behavior. For production, verify a fresh installation with the hosting manager's credentials, restore a database and its media together, and test credential rotation on deployment aliases. Confirm npm scope access and distribution terms before the first public release.

Publish a page, leave another locale in draft, update shared content, then restore a prior translation as a draft. Inspect signed-out results after each action. Release readiness also requires a clean tarball install and a verified fresh kit setup. npm publication is a separate release action.

## Rule index

- [Next.js Integration](../../docs/routing/next-integration.md)
- [Route Configuration Changes](../../docs/routing/configuration-changes.md)
- [Host-Rendered Pages](../../docs/publishing/host-rendered-pages.md)
- [Page Preview](../../docs/publishing/page-preview.md)
- [Publication Refresh](../../docs/publishing/publication-refresh.md)
- [Withdraw a Translation](../../docs/publishing/withdraw-translation.md)
- [Field Labels and Help](../../docs/admin/field-presentation.md)
- [Session Recovery](../../docs/admin/session-recovery.md)
- [Back Up and Restore a Site](../../docs/development/backup-and-restore.md)
- [Field Sections](../../docs/admin/field-sections.md)

- [Package Visibility](../../docs/distribution/package-visibility.md)
- [Supported Locales](../../docs/localization/supported-locales.md)
- [Default Locale](../../docs/localization/default-locale.md)
- [Default Locale URL Prefix](../../docs/localization/default-locale-url-prefix.md)
- [Missing Translations](../../docs/localization/missing-translations.md)
- [Public Path Uniqueness](../../docs/routing/public-path-uniqueness.md)
- [Renamed Slugs](../../docs/routing/renamed-slugs.md)
- [Published SEO Links](../../docs/routing/published-seo-links.md)
- [Independent Translation Publishing](../../docs/publishing/independent-translations.md)
- [Shared Field Publishing](../../docs/publishing/shared-fields.md)
- [Stale Edits](../../docs/publishing/stale-edits.md)
- [Publication History](../../docs/publishing/history.md)
- [Editor Catalog](../../docs/publishing/editor-catalog.md)
- [Restore as Draft](../../docs/publishing/restore-as-draft.md)
- [Shared Editor Password](../../docs/auth/shared-password.md)
- [Sign-In Limits](../../docs/auth/sign-in-limits.md)
- [Image Uploads](../../docs/media/image-uploads.md)
- [Image Alt Text](../../docs/media/image-alt-text.md)
- [Password Rotation](../../docs/auth/password-rotation.md)
- [Media Retention](../../docs/media/history-retention.md)
