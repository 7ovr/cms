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
type AssertFalse<Value extends false> = Value;
export type RejectsMissingTitle = AssertFalse<{} extends Article ? true : false>;
export type RejectsTextPriority = AssertFalse<
  { title: string; priority: string } extends Article ? true : false
>;
export { minimal, openEditor };
createRouteIndex(site, []);
