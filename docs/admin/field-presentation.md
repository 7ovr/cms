# Field Labels and Help

Give a field a `label` to choose the name editors see and `help` to explain what to enter. On a text field, set `multiline: true` for a textarea or `multiline: false` for a single-line input. The field key remains the stored key.

Pass site-specific translations to the admin, for example `<Admin fieldTranslations={{ pl: { Headline: "Nagłówek", Navigation: "Nawigacja" } }} />`. Keys match the displayed field label, section name, select option label, or help sentence. The editor uses the selected interface language and falls back to the configured wording.

Write a short sentence explaining what the value means or how to enter it. Wrap just the literal value in backticks, for example ``help: "Enter the date as `YYYY-MM-DD`."``. Use the same pattern for filenames, paths, package names, and nested field hints.

```ts
faqAnswer: {
  type: "text",
  localized: true,
  label: "Answer",
  help: "Answer the question in the selected language.",
  multiline: true,
}
```

Set `format: "markdown"` on a text field when the site renders its value as Markdown. The editor offers section headings, bold, italic, blockquotes, lists, and links. Choose **Blockquote** to quote the current paragraph or selected paragraphs. Choose it again to remove the quote. Drafts and publications store the Markdown source as a string.

Choose **Insert table** to start a two-column table, or paste a Markdown pipe table with a header and delimiter row. Tab and Shift+Tab move between cells. Enter moves down a row and adds one at the bottom. Ctrl+Enter (Cmd+Enter on macOS) continues below the table. Enable GitHub-style Markdown tables in your site's renderer to display them in previews and publications.

A YouTube URL or link in its own paragraph displays a player in the editor. The site renderer can pass the same URL to `youtubeEmbedUrl` from `@7ovr/cms` and use the returned player URL for an iframe. Links within sentences stay inline.

Use `type: "url"` for web addresses. The editor displays a link icon and preserves the entered string, including a bare domain such as `quillon.example/review`, a site path such as `/contact`, or a fragment such as `#faq`. When rendering a clickable link, use `urlHref(value)` from `@7ovr/cms` to give bare domains an HTTPS destination.

Use `date` for calendar dates. The editor stores a string such as `2026-11-05` without a time zone. Use `select` for a single choice. Editors see the option label and the site receives its stable value.

```ts
date: { type: "date" },
layout: { type: "select", options: [
  { value: "standard", label: "Standard" },
  { value: "wide", label: "Wide" },
] },
```

## Nested fields

A `group` stores a fixed object. Set the localization and section on the top-level field. Children inherit both. Set `rowLabel` to a child text key to show a collapsible group titled with its current value.

```ts
facts: {
  type: "group",
  localized: true,
  fields: { client: { type: "text" }, scope: { type: "text" } },
}
```

An `array` gives editors controls to add, remove and reorder rows. Each row has a stable UUID in `id`. When creating rows from a seed script, assign each one a UUID and retain it across updates.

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
}
```

## Acceptance Test

Change the label on a populated field. Open the editor and confirm the new label and original value appear together.

## Links to pages and posts

Use `{ type: "link" }` for a destination the editor can select by page or post name. The picker searches published titles and paths in the content language. It stores a stable entry reference. For example, choosing Contact can lead visitors to `/contact` in English and `/pl/kontakt` in Polish. A published path change takes effect wherever the reference is resolved.

Render the field with `await cms.linkHref(content.contactLink, locale)`. When the target has no live translation, the result is `undefined` and the site should omit the link. Existing typed URLs continue to resolve as entered. Selecting the entry opts that field into following future path changes. Use `localized: true` when editors should choose destinations independently for each language.
