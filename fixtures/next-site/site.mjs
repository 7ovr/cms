import { defineConfig } from "@7ovr/cms";

export const site = defineConfig({
  locales: ["pl", "en"],
  defaultLocale: "pl",
  pages: { home: { title: { type: "text", required: true, localized: true } } },
});
