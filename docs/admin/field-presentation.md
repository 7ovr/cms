# Field Labels and Help

Use `label` for the name editors see and `help` for a short instruction. Keep the field key stable because it identifies the stored value. Put literal values in backticks, as in ``help: "Enter the date as `YYYY-MM-DD`."``.

Localize labels, sections, option labels, and help with `<Admin fieldTranslations={{ pl: { Headline: "Nagłówek" } }} />`. Keys match the configured wording. The admin uses its interface language and falls back to the configured wording.

| Field      | Editor and site behavior                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `text`     | `multiline: true` renders a textarea and `multiline: false` renders a single line. Set `format: "markdown"` for formatted content. |
| `number`   | Stores a number.                                                                                                                   |
| `checkbox` | Stores a boolean.                                                                                                                  |
| `date`     | Stores a calendar date such as `2026-11-05` without a time zone.                                                                   |
| `select`   | Displays each option's `label` and stores its stable `value`.                                                                      |
| `url`      | Stores the entered domain, path, or fragment. Render with `urlHref(value)` from `@7ovr/cms` to add HTTPS to bare domains.          |
| `image`    | Stores a media `id`, `alt` text, and an optional `decorative` flag. [Image Alt Text](../media/image-alt-text.md)                   |

Markdown fields store Markdown source. The toolbar supports headings, bold, italic, quotes, lists, and links. **Blockquote** toggles the selected paragraphs. Use **Insert table** or paste a pipe table with a header and delimiter row. Tab and Shift+Tab move between cells, Enter moves down or adds a row, and Ctrl+Enter or Cmd+Enter continues below the table. Enable GitHub-style tables in the site renderer.

A standalone YouTube URL or link shows a player. Use `youtubeEmbedUrl` from `@7ovr/cms` to get its iframe URL for the site. Links in sentences stay inline.

## Nested Fields

A `group` stores a fixed object. An `array` lets editors add, remove, and reorder rows. Set `localized` and `section` on the top-level field. Children inherit them. Use `rowLabel` to title a collapsible group or row from a child text value. Give seeded rows stable UUIDs in `id`.

```ts
questions: {
  type: "array",
  localized: true,
  maxRows: 12,
  rowLabel: "question",
  fields: {
    question: { type: "text", required: true },
    answer: { type: "text", multiline: true },
  },
},
```

## Acceptance Test

Change the label of a populated field and verify the editor shows the new label with the original value.

## Links to Pages and Posts

Use `{ type: "link" }` to pick a published page or post by title or path in the editing language. The stable reference follows the target's current published URL. Resolve it with `await cms.linkHref(value, locale)` and omit the link if it returns `undefined`. Typed URLs still work. Set `localized: true` to choose different destinations by language.
