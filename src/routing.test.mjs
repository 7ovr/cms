import assert from "node:assert/strict";
import test from "node:test";
import { createRouteIndex, defineConfig } from "@7ovr/cms";

const config = defineConfig({ locales: ["en", "pl", "de"], defaultLocale: "en" });
const home = { entryId: "home", locale: "en", path: "/" };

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
