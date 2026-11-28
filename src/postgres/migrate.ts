import { readFile } from "node:fs/promises";
import { connect, transaction } from "./connection.js";

const migrations = ["001-content.sql", "002-editor.sql", "003-route-redirects.sql"];

export async function migrate(url: string): Promise<void> {
  const pool = connect(url);
  try {
    await transaction(pool, async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(hashtext('7ovr/cms:migrations'))");
      await client.query("CREATE TABLE IF NOT EXISTS cms_migrations (name text PRIMARY KEY)");
      const { rows } = await client.query<{ name: string }>(
        "SELECT name FROM cms_migrations ORDER BY name",
      );
      if (rows.some((row, i) => row.name !== migrations[i]))
        throw new Error("Unsupported CMS migration history");
      for (const name of migrations.slice(rows.length)) {
        const sql = await readFile(new URL("../../migrations/" + name, import.meta.url), "utf8");
        await client.query(sql);
        await client.query("INSERT INTO cms_migrations VALUES ($1)", [name]);
      }
    });
  } finally {
    await pool.end();
  }
}
