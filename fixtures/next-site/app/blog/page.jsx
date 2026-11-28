import { store } from "../../publication";

export const dynamic = "force-static";
export default async function Blog() {
  const { paths } = await store.publishedRoutes("posts");
  return (
    <ul>
      {paths.map((path) => (
        <li key={path}>
          <a href={path}>{path}</a>
        </li>
      ))}
    </ul>
  );
}
