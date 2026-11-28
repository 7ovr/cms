import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { openStore, migrate, RevisionConflict } from "@7ovr/cms/postgres";

const url = process.env.CMS_TEST_DATABASE_URL;
test("Postgres publishes and restores one scope atomically", { skip: !url }, async (t) => {
  await Promise.all([migrate(url), migrate(url)]);
  const config = {
    locales: ["pl", "en"],
    defaultLocale: "pl",
    pages: {
      services: {
        title: { type: "text", localized: true, required: true },
        price: { type: "number", required: true },
      },
    },
  };
  const store = openStore(config, url);
  t.after(() => store.close());
  const entryId = await store.createEntry("pages", "services");
  const pl = { entryId, locale: "pl" },
    en = { entryId, locale: "en" },
    shared = { entryId, locale: null };
  const path = "/services-" + randomUUID();
  await store.saveDraft(pl, 0, { content: { title: "A" }, path });
  await assert.rejects(store.publish(pl, 1), /required/);
  await store.saveDraft(shared, 0, { content: { price: 70 }, path: null });
  await store.publish(shared, 1);
  await store.saveDraft(en, 0, { content: { title: "English draft" }, path });
  await store.publish(pl, 1);
  await store.saveDraft(shared, 2, { content: { price: 80 }, path: null });
  await store.publish(shared, 3);
  assert.equal(await store.readPublished(en), null);
  assert.deepEqual((await store.readPublished(pl)).content, { title: "A", price: 80 });
  const edits = await Promise.allSettled(
    ["B", "C"].map((title) => store.saveDraft(pl, 2, { content: { title }, path: path + "-new" })),
  );
  assert.equal(edits.filter((e) => e.status === "fulfilled").length, 1);
  assert.ok(edits.find((e) => e.status === "rejected").reason instanceof RevisionConflict);
  await store.publish(pl, 3);
  const before = await store.readPublished(pl);
  await store.restoreDraft(pl, 4, 2);
  assert.deepEqual(await store.readPublished(pl), before);
  assert.equal((await store.readDraft(pl)).content.title, "A");
  assert.deepEqual((await store.publishedRoutes()).resolve(path), {
    status: 308,
    location: path + "-new",
  });
  await store.publish(pl, 5);
  assert.deepEqual(
    (await store.history(pl)).map((h) => h.revision),
    [6, 4, 2],
  );
  assert.equal((await store.publishedRoutes()).resolve(path).status, 200);
  await migrate(url);
  assert.deepEqual(await store.readPublished(pl), { content: { price: 80, title: "A" }, path });
  const other = { entryId: await store.createEntry("pages", "services"), locale: "pl" };
  const otherShared = { ...other, locale: null };
  await store.saveDraft(otherShared, 0, { content: { price: 1 }, path: null });
  await store.publish(otherShared, 1);
  await store.saveDraft(other, 0, { content: { title: "Duplicate" }, path });
  await assert.rejects(store.publish(other, 1), { code: "23505" });
  assert.deepEqual(await store.history(other), []);
  assert.equal((await store.readDraft(other)).revision, 1);
  assert.equal(await store.readPublished(other), null);
  const rename = async (target, revision, nextPath) => {
    const saved = await store.saveDraft(target, revision, {
      content: { title: "Updated" },
      path: nextPath,
    });
    return store.publish(target, saved);
  };
  const middle = path + "-middle",
    latest = path + "-latest";
  await rename(pl, 6, middle);
  await rename(pl, 8, latest);
  let routes = await store.publishedRoutes();
  for (const previous of [path, path + "-new", middle]) {
    assert.deepEqual(routes.resolve(previous), { status: 308, location: latest });
    assert.ok(!routes.paths.includes(previous));
  }
  await rename(other, 1, path);
  routes = await store.publishedRoutes();
  assert.equal(routes.resolve(path).route.entryId, other.entryId);
  const replacement = path + "-replacement";
  await rename(other, 3, replacement);
  routes = await store.publishedRoutes();
  assert.deepEqual(routes.resolve(path), { status: 308, location: replacement });
  assert.deepEqual(routes.resolve(middle), { status: 308, location: latest });
});
