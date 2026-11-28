import { publishedRoutes } from "../publication";

export default async function sitemap() {
  return (await publishedRoutes()).seo(process.env.CMS_ORIGIN).sitemap();
}
