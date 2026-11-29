import assert from "node:assert/strict";
import test from "node:test";
import { mergeDraft, setValue } from "../../dist/admin/merge-draft.js";

test("reapplies edits and deletions to the latest revision and preserves concurrent additions", () => {
  const base = { revision: 2, path: "/home", content: { a: "old", b: "old" } };
  const mine = { ...base, content: { a: "updated" } };
  const latest = { revision: 3, path: "/new", content: { ...base.content, c: "added" } };
  assert.deepEqual(mergeDraft(base, mine, latest), {
    merged: { revision: 3, path: "/new", content: { a: "updated", c: "added" } },
    differences: [],
  });
});

test("resolves overlapping path, deleted field and image edits independently", () => {
  const base = {
    revision: 1,
    path: "/a",
    content: { title: "then", image: { id: "a", alt: "one" } },
  };
  const mine = { ...base, path: "/mine", content: { image: { id: "b", alt: "one" } } };
  const latest = {
    revision: 2,
    path: "/latest",
    content: { title: "now", image: { id: "a", alt: "two" } },
  };
  const { merged, differences } = mergeDraft(base, mine, latest);
  assert.deepEqual(
    differences.map((d) => d.field),
    [null, "title", "image"],
  );
  assert.deepEqual(
    differences.reduce((draft, d) => setValue(draft, d.field, d.latest), merged),
    latest,
  );
});

test("identical concurrent edits require no choice", () => {
  const base = { revision: 1, path: null, content: {} };
  const mine = { ...base, content: { image: { id: "1", alt: "" } } };
  const latest = { ...base, revision: 2, content: { image: { alt: "", id: "1" } } };
  assert.deepEqual(mergeDraft(base, mine, latest), { merged: latest, differences: [] });
});
