import { defineConfig } from "@7ovr/cms";

export const site = defineConfig({
  locales: ["pl", "en"],
  defaultLocale: "pl",
  reservedPaths: ["/blog"],
  posts: {
    article: {
      title: { type: "text", localized: true },
      seoTitle: { type: "text", localized: true },
      description: { type: "text", localized: true },
    },
  },
  pages: {
    home: {
      title: { type: "text", required: true, localized: true },
      seoTitle: { type: "text", localized: true },
      description: { type: "text", localized: true },
    },
  },
});
