import { z } from "zod";
import { RevisionConflict, type openStore } from "../postgres/index.js";
import type { SiteConfig } from "../schema.js";
import type { Snapshot } from "../postgres/index.js";
import { EditorAccessError } from "./options.js";

const scope = z.object({ entryId: z.uuid(), locale: z.string().min(1).nullable() });
const revision = z.number().int().nonnegative();
const operation = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("create"), kind: z.enum(["pages", "posts"]), model: z.string() }),
  z.object({
    operation: z.literal("save"),
    scope,
    revision,
    snapshot: z.object({ path: z.string().nullable(), content: z.record(z.string(), z.unknown()) }),
  }),
  z.object({ operation: z.literal("publish"), scope, revision }),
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
        Object.entries(fields).map(([key, { type, localized, required }]) => [
          key,
          { type, localized, required },
        ]),
      ),
    ]),
  );
}

export function createAdminHandler(
  config: SiteConfig,
  store: ReturnType<typeof openStore>,
  authorize: (request: Request, method: "GET" | "POST") => Promise<void>,
  upload: (request: Request) => Promise<unknown>,
  onPublished?: () => void | Promise<void>,
) {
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
              pages: definitions(config.pages),
              posts: definitions(config.posts),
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
      if (input.operation === "create")
        return json(await store.createEntry(input.kind, input.model));
      if (input.operation === "restore")
        return json(await store.restoreDraft(input.scope, input.revision, input.publication));
      if (input.operation === "save")
        return json(await store.saveDraft(input.scope, input.revision, input.snapshot as Snapshot));
      const published = await store.publish(input.scope, input.revision);
      try {
        await onPublished?.();
      } catch {
        return json(
          {
            revision: published,
            error: "Published successfully. The site cache could not be refreshed.",
          },
          503,
        );
      }
      return json(published);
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
        /^(Missing |Unknown |Invalid |Wrong scope|Shared fields|Expected |Reserved |Path collides|Public path collision|Image exceeds|Input buffer)/.test(
          error.message,
        )
      )
        return json({ error: error.message }, 422);
      return json({ error: "The operation could not be completed." }, 500);
    }
  };
}
