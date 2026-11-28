# Password rotation

## Rule

Reject existing sessions when the hosting manager rotates the password. Apply the production access policy to deployment aliases as well.

Set a fresh password hash and redeploy to the canonical origin. The session signing key depends on both the hash and the session secret. Each protected request checks the signed cookie and database session. Keep preview credentials, origin, and database separate. Rolling back to an old deployment restores its credential settings. Redeploy the desired code with the current credentials when rolling back a code change.

## Why

A removed editor may already have an active session.

## Acceptance test

Rotate the credential with two browsers signed in. Check both sessions and the old deployment URL.
