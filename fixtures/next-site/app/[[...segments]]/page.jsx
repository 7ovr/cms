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
  if (match.status !== 200) return match;
  const page = await store.readPublished(match.route);
  if (!page) return { status: 404 };
  return {
    status: 200,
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
  const result = await publication(await publicPath(params));
  if (result.status !== 200) return {};
  const { page, alternates } = result;
  return {
    title: page.content.seoTitle ?? page.content.title,
    description: page.content.description,
    alternates,
  };
}

export default async function Page({ params }) {
  const result = await publication(await publicPath(params));
  if (result.status === 307) redirect(result.location);
  if (result.status === 308) permanentRedirect(result.location);
  if (result.status === 404) notFound();
  const { page, locale } = result;
  return <h1 lang={locale}>{page.content.title}</h1>;
}
