import { openEditor } from "@7ovr/cms/editor";
import { site } from "./site.mjs";
import { revalidatePath } from "next/cache";

export const editor = openEditor(site, {
  databaseUrl: process.env.DATABASE_URL,
  origin: process.env.CMS_ORIGIN,
  passwordHash: process.env.CMS_ADMIN_PASSWORD_HASH,
  secret: process.env.BETTER_AUTH_SECRET,
  blobToken: process.env.BLOB_READ_WRITE_TOKEN || "unused-in-this-fixture",
  onPublished() {
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  },
});
export const adminHandler = editor.adminHandler;
