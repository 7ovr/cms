import assert from "node:assert/strict";
import test from "node:test";
import { label } from "../../dist/admin/client.js";

test("labels keep numbered content slots readable", () => {
  assert.equal(label("project12Title"), "Project 12 title");
  assert.equal(label("contactEmail"), "Contact email");
  assert.equal(label("seoTitle"), "SEO title");
});
