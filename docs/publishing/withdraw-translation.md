# Withdraw a Translation

Editors can withdraw post translations in the admin. Developers can withdraw a page translation from a server-side maintenance script using the store.

Unpublishing one locale removes its public version. The draft and immutable publication history stay available. Remaining published locales keep their content and update their alternate links. The withdrawn URL drops out of the sitemap.

## Acceptance Test

Publish the same entry in two languages. Withdraw one translation, check its URL and sitemap, then republish it from the saved draft.
