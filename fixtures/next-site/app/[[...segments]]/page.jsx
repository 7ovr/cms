import { openStore } from "@7ovr/cms/postgres";
import { notFound } from "next/navigation";
import { site } from "../../site.mjs";

const store = openStore(site, process.env.DATABASE_URL);
export const dynamic = "force-static";

export async function generateStaticParams() {
  const { paths } = await store.publishedRoutes();
  return paths.map((path) => ({ segments: path.split("/").filter(Boolean) }));
}

export default async function Page({ params }) {
  const { segments = [] } = await params;
  const match = (await store.publishedRoutes()).resolve("/" + segments.join("/"));
  if (match.status !== 200) notFound();
  const page = await store.readPublished(match.route);
  return <h1 lang={match.route.locale}>{page.content.title}</h1>;
}
