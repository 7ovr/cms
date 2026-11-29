import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCms } from "@7ovr/cms/next";

test("site configuration can be imported by a seed script before connecting to storage", () => {
  const config = {
    locales: ["en"],
    defaultLocale: "en",
    pages: { home: { title: { type: "text" } } },
  };
  assert.equal(createCms(config).config, config);
  assert.throws(() => createCms({ ...config, defaultLocale: "pl" }), /Default locale/);
});

test("consumer types accept configured models and report each invalid read at its call site", async (t) => {
  const consumer = join(tmpdir(), randomUUID() + ".mts");
  const fixture = fileURLToPath(new URL("./next.test.mts", import.meta.url)).replaceAll("\\", "/");
  const calls = [
    `import { cms } from ${JSON.stringify(fixture)}`,
    'cms.read("/", "pages", "homepage")',
    'cms.read("/", "posts", "article")',
    'cms.read("/", "page", "homepage")',
    'cms.read("/", "pages", "article")',
    'cms.read("/", "posts", "unknown")',
    'cms.read("/", "globals", "footer")',
    'cms.readHostPage("homepage", "en")',
  ];
  await writeFile(consumer, calls.join("\n"));
  t.after(() => unlink(consumer));
  const compiler = fileURLToPath(
    new URL("bin/tsc", import.meta.resolve("typescript/package.json")),
  );
  const result = spawnSync(
    process.execPath,
    [
      compiler,
      "--ignoreConfig",
      "--strict",
      "--allowImportingTsExtensions",
      "--module",
      "nodenext",
      "--noEmit",
      "--pretty",
      "false",
      consumer,
    ],
    { encoding: "utf8" },
  );
  const diagnostics = [...result.stdout.matchAll(/^.*\.mts\((\d+),\d+\): error (TS\d+)/gm)];
  assert.deepEqual(
    diagnostics.map(([, line, code]) => [Number(line), code]),
    [
      [4, "TS2345"],
      [5, "TS2345"],
      [6, "TS2345"],
      [7, "TS2345"],
      [8, "TS2345"],
    ],
    result.stdout + result.stderr,
  );
});
