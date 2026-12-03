# Public Path Uniqueness

The CMS validates the final public URL across pages, posts, reserved host paths, and locale prefixes. List host-owned routes and asset prefixes in `reservedPaths`.

## Acceptance Test

Reject a duplicate public path and a locale prefix that collides with a live page.
