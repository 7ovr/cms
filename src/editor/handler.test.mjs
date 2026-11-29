import assert from "node:assert/strict";
import test from "node:test";
import { createAdminHandler } from "../../dist/editor/handler.js";

test("a refresh retry keeps the committed revision and never republishes", async (t) => {
  const logs = t.mock.method(console, "error", () => {});
  let publications = 0;
  let refreshes = 0;
  let authorized = 0;
  const handler = createAdminHandler(
    {},
    {
      publish: async () => {
        publications++;
        return 5;
      },
    },
    async () => {
      authorized++;
    },
    undefined,
    async () => {
      if (++refreshes < 3) throw new Error("Refresh unavailable");
    },
  );
  const scope = { entryId: "c9eacee4-92c6-4565-a33c-58cc22aed588", locale: "pl" };
  const send = (body) =>
    handler(
      new Request("https://studio.example/api/cms/edit", {
        method: "POST",
        body: JSON.stringify({ scope, ...body }),
      }),
    );
  const commit = await send({ operation: "publish", revision: 4 });
  assert.equal(commit.status, 200);
  assert.deepEqual(await commit.json(), { revision: 5, refreshPending: true });
  assert.equal((await send({ operation: "refresh" })).status, 503);
  assert.equal((await send({ operation: "refresh" })).status, 200);
  assert.equal(publications, 1);
  assert.equal(authorized, 3);
  assert.equal(logs.mock.callCount(), 2);
  assert.deepEqual(logs.mock.calls[0].arguments[1], scope);
});
