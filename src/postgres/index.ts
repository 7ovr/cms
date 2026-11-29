import type { PoolClient } from "pg";
import { createRouteIndex } from "../routing.js";
import { defineConfig, validateContent, type SiteConfig, type ImageValue } from "../schema.js";
import { connect, transaction } from "./connection.js";
export { migrate } from "./migrate.js";

type Kind = "pages" | "posts";
type Content = Record<string, string | number | ImageValue>;
export interface Scope {
  entryId: string;
  locale: string | null;
}
export interface Snapshot {
  content: Content;
  path: string | null;
}
export interface Draft extends Snapshot {
  revision: number;
}
export interface Publication extends Draft {
  publishedAt: Date;
}
export interface Media {
  id: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export class RevisionConflict extends Error {
  constructor() {
    super("The content revision has changed");
  }
}

export function openStore(config: SiteConfig, url: string) {
  defineConfig(config);
  const pool = connect(url);
  function scopeKey(scope: Scope) {
    if (scope.locale !== null && !config.locales.includes(scope.locale))
      throw new Error("Unknown locale");
    return [scope.entryId, scope.locale ?? ""];
  }
  function fieldsFor(kind: Kind, model: string) {
    const definitions = config[kind];
    if (!definitions || !Object.hasOwn(definitions, model))
      throw new Error("Unknown model: " + model);
    return definitions[model];
  }
  async function withLockedDraft<T>(
    scope: Scope,
    expected: number,
    operation: (
      client: PoolClient,
      key: string[],
      fields: ReturnType<typeof fieldsFor>,
      draft?: Draft,
    ) => Promise<T>,
  ) {
    const key = scopeKey(scope);
    return transaction(pool, async (client) => {
      const entry = (
        await client.query<{ kind: Kind; model: string }>(
          "SELECT kind, model FROM cms_entries WHERE id=$1 FOR UPDATE",
          [scope.entryId],
        )
      ).rows[0];
      if (!entry) throw new Error("Unknown entry");
      const draft = (
        await client.query<Draft>(
          "SELECT revision, content, path FROM cms_drafts WHERE entry_id=$1 AND scope=$2",
          key,
        )
      ).rows[0];
      if ((draft?.revision ?? 0) !== expected) throw new RevisionConflict();
      return operation(client, key, fieldsFor(entry.kind, entry.model), draft);
    });
  }

  return {
    async listEntries() {
      return (
        await pool.query<{
          id: string;
          kind: Kind;
          model: string;
          scope: string | null;
          title: string | null;
          revision: number | null;
          liveRevision: number | null;
        }>(
          `SELECT e.id,e.kind,e.model,d.scope,coalesce(nullif(d.content->>'title',''),d.path) AS title,
        d.revision,d.live_revision AS "liveRevision" FROM cms_entries e LEFT JOIN cms_drafts d
        ON e.id=d.entry_id AND (d.scope='' OR d.scope=ANY($1::text[])) ORDER BY e.kind,e.model,e.id,d.scope`,
          [config.locales],
        )
      ).rows;
    },
    close: () => pool.end(),
    async redirectForPath(path: string): Promise<string | null> {
      const { rows } = await pool.query<{ entryId: string; locale: string; path: string }>(
        `SELECT d.entry_id AS "entryId", d.scope AS locale, h.path
         FROM cms_route_redirects r
         JOIN cms_drafts d USING(entry_id,scope)
         JOIN cms_history h ON (h.entry_id,h.scope,h.revision)=(d.entry_id,d.scope,d.live_revision)
         WHERE r.source_path=$1 AND d.scope=ANY($2::text[])`,
        [path, config.locales],
      );
      if (!rows.length) return null;
      const match = createRouteIndex(config, [{ ...rows[0], previousPaths: [path] }]).resolve(path);
      return match.status === 308 ? match.location : null;
    },
    async readMedia(id: string): Promise<Media | null> {
      const result = await pool.query<Media>(
        "SELECT id,url,width,height,bytes FROM cms_media WHERE id=$1 AND url IS NOT NULL",
        [id],
      );
      return result.rows[0] ?? null;
    },
    async publishedRoutes(kind?: Kind) {
      const { rows } = await pool.query<{
        entryId: string;
        locale: string;
        path: string;
        previousPaths: string[];
      }>(
        `SELECT h.entry_id AS "entryId", h.scope AS locale, h.path,
        ARRAY(SELECT source_path FROM cms_route_redirects r WHERE (r.entry_id,r.scope)=(d.entry_id,d.scope)) AS "previousPaths"
        FROM cms_drafts d JOIN cms_history h ON (h.entry_id,h.scope,h.revision)=(d.entry_id,d.scope,d.live_revision)
        JOIN cms_entries e ON e.id=d.entry_id
        WHERE d.scope=ANY($1::text[]) AND ($2::text IS NULL OR e.kind=$2) ORDER BY d.public_path`,
        [config.locales, kind ?? null],
      );
      return createRouteIndex(config, rows);
    },
    async createEntry(kind: Kind, model: string): Promise<string> {
      fieldsFor(kind, model);
      const { rows } = await pool.query<{ id: string }>(
        "INSERT INTO cms_entries(kind,model) VALUES ($1,$2) RETURNING id",
        [kind, model],
      );
      return rows[0].id;
    },
    async readDraft(scope: Scope): Promise<Draft | null> {
      const { rows } = await pool.query<Draft>(
        "SELECT revision, content, path FROM cms_drafts WHERE entry_id=$1 AND scope=$2",
        scopeKey(scope),
      );
      return rows[0] ?? null;
    },
    async readPreview(scope: Scope): Promise<Snapshot | null> {
      const { rows } = await pool.query<Snapshot>(
        `SELECT coalesce(shared.content,'{}'::jsonb) || draft.content AS content, draft.path
         FROM cms_drafts draft LEFT JOIN cms_drafts shared
           ON shared.entry_id=draft.entry_id AND shared.scope=''
         WHERE draft.entry_id=$1 AND draft.scope=$2`,
        scopeKey(scope),
      );
      return rows[0] ?? null;
    },
    saveDraft(scope: Scope, expected: number, snapshot: Snapshot) {
      return withLockedDraft(scope, expected, async (client, key, fields) => {
        validateContent(
          fields,
          scope.locale === null ? "shared" : "localized",
          snapshot.content,
          "draft",
        );
        if (scope.locale === null && snapshot.path !== null)
          throw new Error("Shared fields cannot have a path");
        if (snapshot.path !== null && typeof snapshot.path !== "string")
          throw new Error("Invalid draft path");
        await client.query(
          `INSERT INTO cms_drafts(entry_id,scope,revision,content,path) VALUES ($1,$2,$3,$4,$5)
          ON CONFLICT(entry_id,scope) DO UPDATE SET revision=excluded.revision, content=excluded.content, path=excluded.path`,
          [...key, expected + 1, snapshot.content, snapshot.path],
        );
        return expected + 1;
      });
    },
    publish(scope: Scope, expected: number) {
      return withLockedDraft(scope, expected, async (client, key, fields, draft) => {
        if (!draft) throw new Error("Missing draft");
        validateContent(
          fields,
          scope.locale === null ? "shared" : "localized",
          draft.content,
          "publish",
        );
        let publicPath: string | null = null;
        const ids = Array.from(
          new Set(
            Object.values(draft.content)
              .filter((value): value is ImageValue => typeof value === "object" && value !== null)
              .map((image) => image.id.toLowerCase()),
          ),
        );
        if (ids.length) {
          const result = await client.query(
            "SELECT id FROM cms_media WHERE id=ANY($1::uuid[]) AND url IS NOT NULL",
            [ids],
          );
          if (result.rowCount !== ids.length) throw new Error("Unknown or incomplete image upload");
        }
        if (scope.locale !== null) {
          if (!draft.path) throw new Error("Missing publication path");
          publicPath = createRouteIndex(config, [
            { entryId: scope.entryId, locale: scope.locale, path: draft.path },
          ]).paths[0];
          const shared = await client.query<{ content: Content }>(
            "SELECT h.content FROM cms_drafts d JOIN cms_history h ON (h.entry_id,h.scope,h.revision)=(d.entry_id,d.scope,d.live_revision) WHERE d.entry_id=$1 AND d.scope=''",
            [scope.entryId],
          );
          validateContent(fields, "shared", shared.rows[0]?.content ?? {}, "publish");
        }
        const revision = expected + 1;
        if (publicPath !== null) {
          await client.query(
            `INSERT INTO cms_route_redirects(source_path,entry_id,scope)
             SELECT public_path,entry_id,scope FROM cms_drafts
             WHERE entry_id=$1 AND scope=$2 AND public_path<>$3
             ON CONFLICT(source_path) DO UPDATE SET entry_id=excluded.entry_id,scope=excluded.scope`,
            [...key, publicPath],
          );
        }
        await client.query(
          "INSERT INTO cms_history(entry_id,scope,revision,content,path) VALUES ($1,$2,$3,$4,$5)",
          [...key, revision, draft.content, draft.path],
        );
        await client.query(
          "UPDATE cms_drafts SET revision=$3, live_revision=$3, public_path=$4 WHERE entry_id=$1 AND scope=$2",
          [...key, revision, publicPath],
        );
        if (publicPath !== null)
          await client.query("DELETE FROM cms_route_redirects WHERE source_path=$1", [publicPath]);
        return revision;
      });
    },
    async readPublished(scope: Scope): Promise<Snapshot | null> {
      const { rows } = await pool.query<Snapshot>(
        `SELECT coalesce(s.content,'{}'::jsonb) || h.content AS content,h.path
        FROM cms_drafts d JOIN cms_history h ON (h.entry_id,h.scope,h.revision)=(d.entry_id,d.scope,d.live_revision)
        LEFT JOIN cms_drafts sd ON sd.entry_id=d.entry_id AND sd.scope=''
        LEFT JOIN cms_history s ON (s.entry_id,s.scope,s.revision)=(sd.entry_id,sd.scope,sd.live_revision)
        WHERE d.entry_id=$1 AND d.scope=$2`,
        scopeKey(scope),
      );
      return rows[0] ?? null;
    },
    async history(scope: Scope): Promise<Publication[]> {
      return (
        await pool.query<Publication>(
          'SELECT revision,content,path,published_at AS "publishedAt" FROM cms_history WHERE entry_id=$1 AND scope=$2 ORDER BY revision DESC',
          scopeKey(scope),
        )
      ).rows;
    },
    restoreDraft(scope: Scope, expected: number, publication: number) {
      return withLockedDraft(scope, expected, async (client, key, fields) => {
        const snapshot = (
          await client.query<Snapshot>(
            "SELECT content,path FROM cms_history WHERE entry_id=$1 AND scope=$2 AND revision=$3",
            [...key, publication],
          )
        ).rows[0];
        if (!snapshot) throw new Error("Unknown publication");
        validateContent(
          fields,
          scope.locale === null ? "shared" : "localized",
          snapshot.content,
          "draft",
        );
        await client.query(
          "UPDATE cms_drafts SET content=$3,path=$4,revision=$5 WHERE entry_id=$1 AND scope=$2",
          [...key, snapshot.content, snapshot.path, expected + 1],
        );
        return expected + 1;
      });
    },
  };
}
