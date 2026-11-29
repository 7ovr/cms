# Stale edits

## Rule

Require the expected revision for draft saves, restores, and publication.

## Why

A stale browser tab can otherwise overwrite a newer edit.

## Acceptance test

Submit two edits against the same revision. Return a conflict for the second. Recover the pending changes on top of the newest draft. Keep independent edits automatically and let the editor choose which value to keep for overlapping fields. Save and reopen the merged draft.
