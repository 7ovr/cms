# Publication history

## Rule

Commit an immutable snapshot and its live pointer in one database transaction per publication.

## Why

History must match what visitors could read.

## Acceptance test

Fail the transaction before commit and verify neither history nor public content changed.
