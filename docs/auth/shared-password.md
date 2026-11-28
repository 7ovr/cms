# Shared editor password

## Rule

Authorize private operations with a Better Auth session created by verifying the site's shared password. Use server-side shared rate limits.

## Why

Anyone entrusted with the password can edit without an individual account.

## Acceptance test

Verify that signed-out callers cannot read drafts, save, publish, or authorize uploads.
