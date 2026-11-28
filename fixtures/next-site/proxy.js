import { NextResponse } from "next/server";
import { openStore } from "@7ovr/cms/postgres";
import { site } from "./site.mjs";

const store = openStore(site, process.env.DATABASE_URL);

export async function proxy(request) {
  const path = await store.redirectForPath(request.nextUrl.pathname);
  if (path) {
    const destination = request.nextUrl.clone();
    destination.pathname = path;
    return NextResponse.redirect(destination, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api/|_next/|sitemap\\.xml$|robots\\.txt$).*)"] };
