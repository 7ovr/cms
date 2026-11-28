import { defineConfig, createRouteIndex, type ContentValues } from "@7ovr/cms";
import { openEditor } from "@7ovr/cms/editor";

const site = defineConfig({
  locales: ["de", "fr"],
  defaultLocale: "de",
  posts: {
    article: {
      title: { type: "text", required: true, localized: true },
      priority: { type: "number" },
    },
  },
});

type Article = ContentValues<typeof site.posts.article>;
const minimal: Article = { title: "Titel" };
// @ts-expect-error A published article requires a title.
const missing: Article = {};
// @ts-expect-error Numeric fields accept numbers.
const invalid: Article = { title: "Titel", priority: "high" };
export { minimal, missing, invalid, openEditor };
createRouteIndex(site, []);
