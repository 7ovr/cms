import { Html } from "../../html";
export const metadata = { title: "CMS", robots: { index: false, follow: false } };
export default function AdminLayout({ children }) {
  return <Html lang="en">{children}</Html>;
}
