import { editor } from "../../../../../editor";

export async function GET(_request, { params }) {
  return editor.readLocalMedia((await params).id);
}
