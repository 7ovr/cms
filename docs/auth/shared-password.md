# Shared Editor Password

The site password signs an editor into a 24-hour Better Auth session. Protected requests check the signed HTTP-only cookie and database session. Sign-out ends that browser's session.

Use a canonical HTTPS origin for secure cookies. HTTP is available on loopback. Mutations require the matching browser `Origin` header. [Sign-In Limits](sign-in-limits.md)

## Acceptance Test

Verify signed-out requests cannot read drafts, save, publish, or upload.
