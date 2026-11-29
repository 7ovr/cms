import { site } from "../../site.mjs";
import { Html } from "../../html";

export default async function Layout({ children, params }) {
  const { cmsPath = [] } = await params;
  const lang = site.locales.find((locale) => locale === cmsPath[0]) ?? site.defaultLocale;
  return <Html lang={lang}>{children}</Html>;
}
