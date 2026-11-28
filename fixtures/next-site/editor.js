import { openEditor } from "@7ovr/cms/editor";
import { site } from "./site.mjs";

export const editor = openEditor(site, {
  databaseUrl: process.env.DATABASE_URL,
  origin: process.env.CMS_ORIGIN,
  passwordHash: process.env.CMS_ADMIN_PASSWORD_HASH,
  secret: process.env.BETTER_AUTH_SECRET,
  blobToken: "unused-in-this-fixture",
});
