import { cache } from "react";
import { openStore } from "@7ovr/cms/postgres";
import { site } from "./site.mjs";

export const store = openStore(site, process.env.DATABASE_URL);
export const publishedRoutes = cache(() => store.publishedRoutes());
