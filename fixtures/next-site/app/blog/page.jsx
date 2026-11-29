import { editor as cms } from "../../editor";

export const dynamic = "force-static";
export default async function Blog() {
  const paths = await cms.paths("posts");
  const articles = await Promise.all(paths.map((path) => cms.read(path, "posts", "article")));
  return (
    <ul>
      {articles.map(({ pathname, content, locale }) => (
        <li key={pathname}>
          <a href={pathname} lang={locale}>
            {content.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
