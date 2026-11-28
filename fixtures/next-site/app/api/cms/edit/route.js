import { EditorAccessError } from "@7ovr/cms/editor";
import { revalidatePath } from "next/cache";
import { editor } from "../../../../editor";

export async function POST(request) {
  const { operation, scope, revision, snapshot } = await request.json();
  try {
    if (operation === "save") {
      return Response.json(await editor.saveDraft(request, scope, revision, snapshot));
    }
    if (operation === "publish") {
      const published = await editor.publish(request, scope, revision);
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
      return Response.json(published);
    }
    return new Response(null, { status: 400 });
  } catch (error) {
    if (error instanceof EditorAccessError) return new Response(null, { status: error.status });
    throw error;
  }
}
