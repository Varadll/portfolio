import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/admin-auth";

// Called by the admin panel after every save. The site is small, so we mark
// every page stale at once: visitors get fresh content on their next request
// and pages are regenerated in the background (ISR).
export async function POST() {
  try {
    const denied = await requireAdmin();
    if (denied) {
      return NextResponse.json({ error: denied.error }, { status: denied.status });
    }
    revalidatePath("/", "layout");
    return NextResponse.json({ revalidated: true });
  } catch (err) {
    console.error("[revalidate] failed", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Revalidation failed" },
      { status: 500 }
    );
  }
}
