import { defineConfig } from "@7ovr/cms";

export const site = defineConfig({
  locales: ["pl", "en"],
  defaultLocale: "pl",
  reservedPaths: ["/blog", "/cms-preview"],
  posts: {
    article: {
      title: { type: "text", localized: true, required: true },
      cover: { type: "image", localized: true, section: "Story" },
      credit: { type: "text", localized: false },
      body: { type: "text", localized: true, section: "Story" },
      seoTitle: { type: "text", localized: true },
      seoDescription: { type: "text", localized: true },
    },
  },
  pages: {
    home: {
      title: { type: "text", required: true, localized: true },
      seoTitle: { type: "text", localized: true },
      seoDescription: { type: "text", localized: true },
    },
  },
});
