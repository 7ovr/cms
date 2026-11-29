import { createCms } from "@7ovr/cms/next";
import { site } from "./site.mjs";

export const proxy = createCms(site).proxy;
export const config = {
  matcher: ["/((?!api/|admin(?:/|$)|_next/|sitemap\\.xml$|robots\\.txt$).*)"],
};
