import { createCms } from "@7ovr/cms/next";
import { site } from "./site.mjs";

export const editor = createCms(site);
export const adminHandler = editor.adminHandler;
