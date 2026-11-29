import assert from "node:assert/strict";
import test from "node:test";
import { defineConfig, validateContent } from "@7ovr/cms";

const config = defineConfig({
  locales: ["en", "pl", "de"],
  defaultLocale: "en",
  pages: { home: { title: { type: "text", localized: true, required: true } } },
  posts: { article: { priority: { type: "number" } } },
});
test("validates locale config and field definitions", () => {
  for (const locales of [[], ["en", "en"], ["en", "en-us"], ["de"]])
    assert.throws(() => defineConfig({ ...config, locales }));
  assert.throws(() => defineConfig({ ...config, posts: { post: { title: { type: "invalid" } } } }));
});
test("validates shared and translated snapshots independently", () => {
  const fields = { ...config.pages.home, ...config.posts.article };
  validateContent(fields, "localized", {}, "draft");
  validateContent(fields, "localized", { title: "English" }, "publish");
  validateContent(fields, "shared", { priority: 0 }, "publish");
  for (const values of [{}, { title: " " }, { title: 22 }, { priority: 2 }, { unknown: 1 }])
    assert.throws(() => validateContent(fields, "localized", values, "publish"));
  assert.throws(() => validateContent(fields, "shared", { priority: NaN }, "draft"));
});
test("field sections require a nonempty trimmed label", () => {
  const sectionConfig = (section) => ({
    ...config,
    pages: { home: { title: { type: "text", section } } },
  });
  assert.equal(defineConfig(sectionConfig("Hero")).pages.home.title.section, "Hero");
  for (const section of [null, 0, "", " ", " Hero", "Hero "])
    assert.throws(() => defineConfig(sectionConfig(section)), /Invalid section on title/);
});
