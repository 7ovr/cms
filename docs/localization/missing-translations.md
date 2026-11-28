# Missing translations

## Rule

Return 404 for an unpublished translation and omit it from alternates and the sitemap.

## Why

Visitors should only reach translations that an editor has published.

## Acceptance test

Publish one locale while another is in draft and inspect both routes and the sitemap.
