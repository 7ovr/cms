import { z } from "zod";
import { RevisionConflict, type openStore } from "@/postgres/index";
import type { SiteConfig } from "@/schema";
import type { Scope, Snapshot } from "@/postgres/index";
import { EditorAccessError, type EditorOptions } from "@/editor/options";

const scope = z.object({ entryId: z.uuid(), locale: z.string().min(1).nullable() });
const revision = z.number().int().nonnegative();
const operation = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("deletePage"), entryId: z.uuid() }),
  z.object({ operation: z.literal("deletePost"), entryId: z.uuid() }),
  z.object({
    operation: z.literal("create"),
    kind: z.enum(["pages", "posts"]),
    model: z.string(),
  }),
  z.object({
    operation: z.literal("save"),
    scope,
    revision,
    snapshot: z.object({ path: z.string().nullable(), content: z.record(z.string(), z.unknown()) }),
  }),
  z.object({ operation: z.literal("publish"), scope, revision }),
  z.object({ operation: z.literal("unpublish"), scope, revision }),
  z.object({ operation: z.literal("refresh"), scope }),
  z.object({ operation: z.literal("restore"), scope, revision, publication: revision }),
]);

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "private, no-store" } });
}
function definitions(group: SiteConfig["pages"]) {
  return Object.fromEntries(
    Object.entries(group ?? {}).map(([name, fields]) => [
      name,
      Object.fromEntries(
        Object.entries(fields).map(
          ([key, { type, localized, required, section, label, help, multiline }]) => [
            key,
            { type, localized, required, section, label, help, multiline },
          ],
        ),
      ),
    ]),
  );
}

export async function unpublishPost(
  store: ReturnType<typeof openStore>,
  scope: Scope,
  revision: number,
) {
  if ((await store.readPublishedDocument(scope))?.kind !== "posts")
    throw new EditorAccessError(403);
  return store.unpublish(scope, revision);
}

export function createAdminHandler(
  config: SiteConfig,
  store: ReturnType<typeof openStore>,
  authorize: (request: Request, method: "GET" | "POST") => Promise<void>,
  upload: (request: Request) => Promise<unknown>,
  onPublished?: EditorOptions["onPublished"],
) {
  async function refresh(scope: Scope) {
    try {
      await onPublished?.(scope);
      return true;
    } catch (error) {
      console.error("CMS publication cache refresh failed", scope, error);
      return false;
    }
  }
  return async function handler(request: Request): Promise<Response> {
    try {
      if (request.method !== "GET" && request.method !== "POST")
        return json({ error: "Method not allowed" }, 405);
      await authorize(request, request.method);
      const query = new URL(request.url).searchParams;
      if (request.method === "GET") {
        const view = query.get("view") ?? "entries";
        if (view === "media") {
          const media = await store.readMedia(z.uuid().parse(query.get("id")));
          return media ? json(media) : json({ error: "Image unavailable." }, 404);
        }
        if (view === "entries")
          return json({
            entries: await store.listEntries(),
            site: {
              locales: config.locales,
              defaultLocale: config.defaultLocale,
              prefixDefaultLocale: config.prefixDefaultLocale ?? false,
              pages: definitions(config.pages),
              posts: definitions(config.posts),
              hostPages: config.hostPages ?? [],
            },
          });
        const target = scope.parse({
          entryId: query.get("entryId"),
          locale: query.get("locale") || null,
        });
        if (view === "draft") return json(await store.readDraft(target));
        if (view === "preview") return json(await store.readPreview(target));
        if (view === "history") return json(await store.history(target));
        return json({ error: "Unknown view" }, 400);
      }
      if (query.get("operation") === "upload") return json(await upload(request));
      const input = operation.parse(await request.json());
      if (
        input.operation === "deletePage" ||
        (input.operation === "create" && input.kind === "pages")
      )
        throw new EditorAccessError(403);
      if (input.operation === "deletePost") {
        await store.deleteEntry("posts", input.entryId);
        return json({ refreshPending: !(await refresh({ entryId: input.entryId, locale: null })) });
      }
      if (input.operation === "create")
        return json(await store.createEntry(input.kind, input.model));
      if (input.operation === "restore")
        return json(await store.restoreDraft(input.scope, input.revision, input.publication));
      if (input.operation === "save")
        return json(await store.saveDraft(input.scope, input.revision, input.snapshot as Snapshot));
      if (input.operation === "refresh") {
        return (await refresh(input.scope))
          ? json(null)
          : json({ error: "The site cache could not be refreshed. Try again." }, 503);
      }
      const published =
        input.operation === "unpublish"
          ? await unpublishPost(store, input.scope, input.revision)
          : await store.publish(input.scope, input.revision);
      return (await refresh(input.scope))
        ? json(published)
        : json({ revision: published, refreshPending: true });
    } catch (error) {
      if (error instanceof EditorAccessError)
        return json(
          { error: error.status === 401 ? "Sign in to continue." : "Request denied." },
          error.status,
        );
      if (error instanceof RevisionConflict)
        return json(
          { error: "Another editor changed this draft. Reload before saving again." },
          409,
        );
      if (error instanceof z.ZodError || error instanceof SyntaxError)
        return json({ error: "Invalid editor request." }, 400);
      if (error instanceof Error && "code" in error && error.code === "23505")
        return json({ error: "This URL is already published." }, 409);
      if (
        error instanceof Error &&
        /^(Missing |Unknown |Invalid |Wrong scope|Shared fields|Choose a translation|Published paths differ|Expected |Reserved |Path collides|Public path collision|Image exceeds|Image storage is unavailable|Input buffer)/.test(
          error.message,
        )
      )
        return json({ error: error.message }, 422);
      return json({ error: "The operation could not be completed." }, 500);
    }
  };
}
