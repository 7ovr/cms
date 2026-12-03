# Sign-In Limits

PostgreSQL enforces 60 password checks per site per minute across instances. On Vercel it also enforces 10 per client address per minute, using the platform's `x-vercel-forwarded-for` header. [Vercel Request Headers](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for)

## Acceptance Test

Exhaust a client's limit on one instance and check for 429 on another. Exhaust the site limit and try a new address. Check that the next window permits sign-in.
