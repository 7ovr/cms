import { cache } from "react";
import { linkedEntryId, urlHref } from "@/url";
import { revalidatePath } from "next/cache.js";
import { openStore, type Scope } from "@/postgres/index";
import {
  read,
  checkPublication,
  type ModelName,
  type PublishedContent,
  type PublishedPage,
} from "@/read";
import { defineConfig, type Fields, type ContentValues, type SiteConfig } from "@/schema";
import { createPublicationProxy, type ProxyOptions } from "@/proxy";
import type { openEditor } from "@/editor/index";

export type CmsParams = { cmsPath?: string[] };
type PathInput = string | CmsParams | Promise<CmsParams>;
type Collection<C extends SiteConfig> = keyof C & ("pages" | "posts");
type Model<C extends SiteConfig, K extends Collection<C>> = keyof C[K] & string;
type ResolvedPage<C extends SiteConfig> = {
  [K in Collection<C>]: {
    [M in Model<C, K>]: C[K][M] extends Fields
      ? PublishedPage<ContentValues<C[K][M]>> & { kind: K; model: M }
      : never;
  }[Model<C, K>];
}[Collection<C>];

async function pathnameOf(input: PathInput) {
  if (typeof input === "string") return input;
  return "/" + ((await input).cmsPath ?? []).map(encodeURIComponent).join("/");
}

async function navigate(
  result: { status: 404 } | { status: 307 | 308; location: string },
): Promise<never> {
  const navigation = await import("next/navigation");
  if (result.status === 307) return navigation.redirect(result.location);
  if (result.status === 308) return navigation.permanentRedirect(result.location);
  return navigation.notFound();
}

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Missing " + name);
  return value;
}

export function createCms<const C extends SiteConfig>(config: C) {
  defineConfig(config);
  let database: ReturnType<typeof openStore<C>> | undefined;
  let editing: Promise<ReturnType<typeof openEditor>> | undefined;
  function store() {
    return (database ??= openStore(config, required("DATABASE_URL")));
  }
  function origin() {
    const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const url =
      process.env.SITE_URL ?? (production ? "https://" + production : process.env.CMS_ORIGIN);
    if (!url) throw new Error("Set SITE_URL to the public site origin");
    return new URL(url).origin;
  }
  function editor() {
    return (editing ??= import("@/editor/index")
      .then(({ openEditor }) =>
        openEditor(config, {
          databaseUrl: required("DATABASE_URL"),
          origin: process.env.CMS_ORIGIN ?? origin(),
          passwordHash: required("CMS_ADMIN_PASSWORD_HASH"),
          secret: required("BETTER_AUTH_SECRET"),
          blobToken: process.env.BLOB_READ_WRITE_TOKEN,
          localMediaDirectory: process.env.BLOB_READ_WRITE_TOKEN
            ? undefined
            : process.env.CMS_LOCAL_MEDIA_DIRECTORY,
          onPublished: () => {
            revalidatePath("/", "layout");
            revalidatePath("/sitemap.xml");
          },
        }),
      )
      .catch((error) => {
        editing = undefined;
        throw error;
      }));
  }
  const routes = cache(() => store().publishedRoutes());
  const routesForPath = cache((path: string) => store().routesForPath(path));
  const published = cache(async <M extends ModelName<C>>(pathname: string, model: M) => {
    const result = await read<C, M>(pathname, {
      store: store(),
      origin: origin(),
      routes: await routesForPath(pathname),
      model,
    });
    if (result.status !== 200) return navigate(result);
    return { ...result, pathname };
  });
  function readPage<K extends Collection<C>, M extends Model<C, NoInfer<K>>>(
    input: PathInput,
    collection: K,
    model: M,
  ): Promise<PublishedPage<PublishedContent<C, `${K}.${M}` & ModelName<C>>>>;
  function readPage<M extends ModelName<C>>(
    input: PathInput,
    qualifiedModel: M,
  ): Promise<PublishedPage<PublishedContent<C, M>>>;
  async function readPage(
    input: PathInput,
    collection: string,
    model?: string,
  ): Promise<PublishedPage<unknown>> {
    const path = await pathnameOf(input);
    const key = model === undefined ? collection : collection + "." + model;
    return published(path, key as ModelName<C>);
  }
  const resolve = cache(async (pathname: string): Promise<ResolvedPage<C>> => {
    const index = await routesForPath(pathname);
    const match = index.resolve(pathname);
    if (match.status !== 200) return navigate(match);
    const { entryId, locale } = match.route;
    const doc = await store().readPublishedDocument(match.route);
    if (!doc || doc.path !== match.route.path) return navigate({ status: 404 });
    const fields = config[doc.kind]?.[doc.model];
    if (!fields) return navigate({ status: 404 });
    checkPublication(fields, doc.content, doc.kind + "." + doc.model, entryId, locale);
    return {
      ...doc,
      entryId,
      locale,
      pathname,
      status: 200,
      alternates: index.seo(origin()).forPath(pathname),
    } as ResolvedPage<C>;
  });
  const paths = cache(
    async (kind: "pages" | "posts") => (await store().publishedRoutes(kind)).paths,
  );
  const readHostPage = cache(
    async <M extends NonNullable<C["hostPages"]>[number] & keyof NonNullable<C["pages"]> & string>(
      name: M,
      locale: string,
    ) => store().readHostPage(name, locale),
  );
  return {
    config,
    origin,
    paths,
    async linkHref(value: string | undefined, locale: string) {
      if (!value) return undefined;
      const id = linkedEntryId(value);
      return id ? (await routes()).pathForEntry(id, locale) : urlHref(value);
    },
    readHostPage,
    proxy: (request: Request, options?: ProxyOptions) =>
      createPublicationProxy(store())(request, options),
    resolve: async (input: PathInput) => resolve(await pathnameOf(input)),
    read: readPage,
    async staticParams() {
      return (await routes()).paths.map((path) => ({
        cmsPath: path.split("/").filter(Boolean).map(decodeURIComponent),
      }));
    },
    async alternates(path: string) {
      return (await routesForPath(path)).seo(origin()).forPath(path);
    },
    async sitemap() {
      return (await routes()).seo(origin()).sitemap();
    },
    media: (ids: readonly string[]) => store().readMediaByIds(ids),
    authHandler: async (request: Request) => (await editor()).authHandler(request),
    adminHandler: async (request: Request) => (await editor()).adminHandler(request),
    readLocalMedia: async (id: string) => (await editor()).readLocalMedia(id),
    async preview({ entryId, locale }: { entryId?: string; locale: string }) {
      if (
        !entryId ||
        !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(entryId) ||
        !config.locales.includes(locale)
      )
        return navigate({ status: 404 });
      const { headers } = await import("next/headers");
      const { EditorAccessError } = await import("@/editor/options");
      const request = new Request(new URL("/cms-preview", process.env.CMS_ORIGIN ?? origin()), {
        headers: await headers(),
      });
      try {
        const snapshot = await (await editor()).readPreviewDocument(request, { entryId, locale });
        if (snapshot) return { ...snapshot, entryId, locale };
      } catch (error) {
        if (!(error instanceof EditorAccessError)) throw error;
      }
      return navigate({ status: 404 });
    },
    readPreview: async (request: Request, scope: Scope) =>
      (await editor()).readPreview(request, scope),
  };
}
