# Public path uniqueness

## Rule

Validate the final public path across all entry types, reserved application paths, and configured locale prefixes.

## Why

A URL must resolve unambiguously.

## Acceptance test

Reject a new language prefix that conflicts with a live page.
