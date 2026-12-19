import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/admin-auth";
import { renderMarkdown } from "@/lib/markdown";

// Renders Markdown exactly as the public page will, for the editor preview.
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) {
    return NextResponse.json({ error: denied.error }, { status: denied.status });
  }
  const { markdown } = await request.json();
  if (typeof markdown !== "string") {
    return NextResponse.json({ error: "markdown must be a string" }, { status: 400 });
  }
  return NextResponse.json(await renderMarkdown(markdown));
}
