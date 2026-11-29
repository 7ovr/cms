import type { SiteConfig } from "../schema.js";
import type { openStore } from "../postgres/index.js";

export type Row = Awaited<ReturnType<ReturnType<typeof openStore>["listEntries"]>>[number];
export type Catalog = { site: SiteConfig; entries: Row[] };
export type Kind = "pages" | "posts";
export const endpoint = "/api/cms/edit";
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, cache: "no-store" });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new RequestError(
      typeof body?.error === "string"
        ? body.error
        : response.status === 401
          ? "Incorrect password."
          : "Request failed.",
      response.status,
    );
  return body;
}
export function post<T>(body: unknown, url = endpoint) {
  return api<T>(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
export function label(key: string) {
  const words = key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
export function state(row?: Row) {
  return !row?.revision
    ? "Empty"
    : !row.liveRevision
      ? "Draft"
      : row.revision === row.liveRevision
        ? "Published"
        : "Changed";
}
export function message(error: unknown) {
  return error instanceof Error ? error.message : "Request failed.";
}
