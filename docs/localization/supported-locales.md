# Supported locales

## Rule

Each installation declares a nonempty list of unique canonical locale codes. Store translations by locale code.

## Why

A site can add languages without changing its database schema.

## Acceptance test

Add a third locale and save a translation using the existing schema. Reject duplicate locale codes.
