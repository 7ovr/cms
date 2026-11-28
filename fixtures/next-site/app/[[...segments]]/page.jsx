import { notFound, permanentRedirect, redirect } from "next/navigation";
import { cache } from "react";
import { store, publishedRoutes } from "../../publication";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const { paths } = await store.publishedRoutes();
  return paths.map((path) => ({ segments: path.split("/").filter(Boolean) }));
}

const publication = cache(async (path) => {
  const routes = await publishedRoutes();
  const match = routes.resolve(path);
  if (match.status === 307) redirect(match.location);
  if (match.status === 308) permanentRedirect(match.location);
  if (match.status === 404) notFound();
  const page = await store.readPublished(match.route);
  if (!page) notFound();
  return {
    page,
    locale: match.route.locale,
    alternates: routes.seo(process.env.CMS_ORIGIN).forPath(path),
  };
});

async function publicPath(params) {
  const { segments = [] } = await params;
  return "/" + segments.join("/");
}

export async function generateMetadata({ params }) {
  const { page, alternates } = await publication(await publicPath(params));
  return {
    title: page.content.seoTitle ?? page.content.title,
    description: page.content.description,
    alternates,
  };
}

export default async function Page({ params }) {
  const { page, locale } = await publication(await publicPath(params));
  return <h1 lang={locale}>{page.content.title}</h1>;
}
