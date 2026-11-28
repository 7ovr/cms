# Password rotation

## Rule

Reject existing sessions when the hosting manager rotates the password. Apply the production access policy to deployment aliases as well.

## Why

A removed editor may already have an active session.

## Acceptance test

Rotate the credential with two browsers signed in. Check both sessions and the old deployment URL.
