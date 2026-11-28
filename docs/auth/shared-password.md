# Shared editor password

## Rule

Authorize private operations with a Better Auth session created by verifying the site's shared password. Use server-side shared rate limits.

Sign-in creates a 24-hour session for the internal editor. Sign-out removes only that session. HTTPS cookies are secure and HTTP-only. Pin the canonical origin and require the browser's matching Origin header on mutations. Local development can use HTTP on loopback.

## Why

Anyone entrusted with the password can edit without an individual account.

## Acceptance test

Verify that signed-out callers cannot read drafts, save, publish, or authorize uploads.
