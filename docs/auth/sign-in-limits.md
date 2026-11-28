# Sign-In Limits

## Rule

Allow up to 60 password checks per site per minute. On Vercel, also allow up to 10 per forwarded client address per minute. Store counters in the site's PostgreSQL database so all instances share the limits. Read the platform-provided address only inside a Vercel deployment. [Vercel Request Headers](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for)

## Acceptance Test

Exhaust a client's allowance against one instance and verify that a second instance returns 429. Exhaust the site allowance and try another address. A fresh window permits sign-in again.
