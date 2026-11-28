import assert from "node:assert/strict";
import test from "node:test";
import { defineConfig, validateContent, createRouteIndex } from "@7ovr/cms";

const config = defineConfig({
  locales: ["en", "pl", "de"],
  defaultLocale: "en",
  pages: { home: { title: { type: "text", localized: true, required: true } } },
  posts: { article: { priority: { type: "number" } } },
});
const home = { entryId: "home", locale: "en", path: "/" };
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
test("an unprefixed site can launch with one language and add translations", () => {
  const single = defineConfig({ ...config, locales: ["en"] });
  assert.deepEqual(createRouteIndex(single, [home]).paths, ["/"]);
  const routes = createRouteIndex(config, [home, { ...home, locale: "pl", path: "/cześć" }]);
  assert.equal(routes.resolve("/").status, 200);
  assert.equal(routes.resolve("/de").status, 404);
  assert.deepEqual(routes.resolve("/en"), { status: 308, location: "/" });
  assert.deepEqual(routes.resolve("/PL/cześć/"), { status: 308, location: "/pl/cze%C5%9B%C4%87" });
  assert.equal(routes.resolve(routes.paths[1]).route.locale, "pl");
});
test("prefixes all languages and omits withdrawn locales", () => {
  const routes = createRouteIndex({ ...config, prefixDefaultLocale: true }, [
    home,
    { ...home, locale: "fr" },
  ]);
  assert.deepEqual(routes.resolve("/"), { status: 307, location: "/en" });
  assert.deepEqual(routes.paths, ["/en"]);
  assert.equal(routes.resolve("/fr").status, 404);
});
test("checks final URLs across content types, locale prefixes and host routes", () => {
  for (const path of [
    "/pl/about",
    "/de",
    "/admin/edit",
    "/api",
    "/_next/static",
    "/checkout/cart",
    "/%2e%2e",
    "/a%2Fb",
  ])
    assert.throws(() =>
      createRouteIndex({ ...config, reservedPaths: ["/checkout"] }, [{ ...home, path }]),
    );
  assert.throws(() => createRouteIndex(config, [home, { ...home, entryId: "post" }]));
  assert.throws(() => createRouteIndex(config, [home, { ...home, path: "/another" }]));
});
