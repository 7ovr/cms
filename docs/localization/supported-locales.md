# Supported Locales

Set `locales` to a nonempty list of unique canonical locale codes. The database uses the code as the translation key.

## Acceptance Test

Add a third locale and save a translation without a migration. Check that duplicate codes are rejected.
