# Default locale URL prefix

## Rule

The site chooses whether its default language is served at the root or under a locale prefix. With every language prefixed, redirect the root temporarily to the default language.

## Why

The site controls its public URL structure.

## Acceptance test

Test both prefix modes and verify exactly one canonical URL for each published translation.
