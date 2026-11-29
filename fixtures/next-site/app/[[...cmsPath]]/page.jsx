import { editor as cms } from "../../editor";
import { Document } from "../../document";

export const dynamic = "force-static";
export const generateStaticParams = cms.staticParams;

export async function generateMetadata({ params }) {
  const { content, alternates } = await cms.resolve(params);
  return {
    title: content.seoTitle ?? content.title,
    description: content.seoDescription,
    alternates,
  };
}

export default async function Page({ params }) {
  return <Document page={await cms.resolve(params)} />;
}
