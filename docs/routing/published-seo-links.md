# Published SEO Links

## Rule

Each published translation has an absolute canonical URL pointing to itself. Link language alternatives by entry ID so each translation can have its own slug. Include the default language as `x-default` when that translation is published. Build sitemap entries from the same published routes.

## Acceptance Test

Publish a new English slug, then inspect the English canonical, the Polish page's English alternate, the blog listing, and the sitemap. Each should link to the new URL. Saving a draft should preserve the current public URLs.
