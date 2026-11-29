import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { connect, transaction } from "@/postgres/connection";

const baseline = "001-initial.sql";

export async function migrate(url: string): Promise<void> {
  const pool = connect(url);
  try {
    await transaction(pool, async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(hashtext('7ovr/cms:migrations'))");
      await client.query("CREATE TABLE IF NOT EXISTS cms_migrations (name text PRIMARY KEY)");
      const { rows } = await client.query<{ name: string }>(
        "SELECT name FROM cms_migrations ORDER BY name",
      );
      const sql = (
        await readFile(new URL("../../migrations/" + baseline, import.meta.url), "utf8")
      ).replaceAll("\r\n", "\n");
      const fingerprint = baseline + ":" + createHash("sha256").update(sql).digest("hex");
      if (rows.length === 1 && rows[0].name === fingerprint) return;
      if (rows.length)
        throw new Error(
          "The development schema has changed. Reset the development database and reseed it.",
        );
      await client.query(sql);
      await client.query("INSERT INTO cms_migrations(name) VALUES ($1)", [fingerprint]);
    });
  } finally {
    await pool.end();
  }
}
