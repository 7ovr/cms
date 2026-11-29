import { openStore, type Scope, type Snapshot } from "../postgres/index.js";
import { connect } from "../postgres/connection.js";
import type { SiteConfig } from "../schema.js";
import { createEditorAuth } from "./auth.js";
import type { EditorOptions } from "./options.js";
import { uploadImage } from "./media.js";
import { createAdminHandler } from "./handler.js";

export { EditorAccessError, type EditorOptions } from "./options.js";
import { hashPassword } from "better-auth/crypto";
export async function hashEditorPassword(password: string): Promise<string> {
  if (!password || password.length > 1024)
    throw new Error("Expected a password between 1 and 1024 characters");
  return hashPassword(password);
}

export function openEditor(config: SiteConfig, options: EditorOptions) {
  if (!options.blobToken) throw new Error("Configure the site's Blob read-write token");
  const store = openStore(config, options.databaseUrl);
  const pool = connect(options.databaseUrl);
  const auth = createEditorAuth(options, pool);
  return {
    authHandler: auth.handler,
    adminHandler: createAdminHandler(
      config,
      store,
      auth.authorize,
      (request) => uploadImage(pool, options.blobToken, request),
      options.onPublished,
    ),
    async listEntries(request: Request) {
      await auth.authorize(request, "GET");
      return store.listEntries();
    },
    async close() {
      await Promise.all([store.close(), pool.end()]);
    },
    async readDraft(request: Request, scope: Scope) {
      await auth.authorize(request, "GET");
      return store.readDraft(scope);
    },
    async readPreview(request: Request, scope: Scope) {
      await auth.authorize(request, "GET");
      return store.readPreview(scope);
    },
    async history(request: Request, scope: Scope) {
      await auth.authorize(request, "GET");
      return store.history(scope);
    },
    async createEntry(request: Request, kind: "pages" | "posts", model: string) {
      await auth.authorize(request, "POST");
      return store.createEntry(kind, model);
    },
    async saveDraft(request: Request, scope: Scope, expected: number, snapshot: Snapshot) {
      await auth.authorize(request, "POST");
      return store.saveDraft(scope, expected, snapshot);
    },
    async publish(request: Request, scope: Scope, expected: number) {
      await auth.authorize(request, "POST");
      return store.publish(scope, expected);
    },
    async restoreDraft(request: Request, scope: Scope, expected: number, revision: number) {
      await auth.authorize(request, "POST");
      return store.restoreDraft(scope, expected, revision);
    },
    async uploadImage(request: Request) {
      await auth.authorize(request, "POST");
      return uploadImage(pool, options.blobToken, request);
    },
  };
}
