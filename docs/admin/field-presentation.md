# Field Labels and Help

Give a field a `label` to choose the name editors see and `help` to explain what to enter. On a text field, set `multiline: true` for a textarea or `multiline: false` for a single-line input. The field key remains the stored key.

```ts
faqAnswer: {
  type: "text",
  localized: true,
  label: "Answer",
  help: "Answer the question in the selected language.",
  multiline: true,
}
```

## Acceptance Test

Change the label on a populated field. Open the editor and confirm the new label and original value appear together.
