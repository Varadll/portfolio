import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/server/admin-auth";

// Tables the admin panel may touch. Anything else is refused, so a stolen
// session can't reach auth or storage tables through the service role.
const TABLES = new Set([
  "projects",
  "project_testimonials",
  "experience",
  "education",
  "certifications",
  "contact_messages",
  "site_settings",
  "posts",
]);

const ORDER_COLUMNS = new Set(["sort_order", "created_at", "updated_at", "published_at"]);

// Generic admin CRUD route — uses service role key to bypass RLS
export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) {
      return NextResponse.json({ error: denied.error }, { status: denied.status });
    }

    const admin = getSupabaseAdmin();

    const { table, operation, data, id, orderBy, ascending } = await request.json();

    if (typeof table !== "string" || !TABLES.has(table)) {
      return NextResponse.json({ error: "Unknown table" }, { status: 400 });
    }

    switch (operation) {
      case "insert": {
        const { data: result, error } = await admin
          .from(table)
          .insert(data)
          .select()
          .single();
        if (error) {
          console.error("[admin/crud] insert", table, error);
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json(result);
      }
      case "update": {
        const { error } = await admin.from(table).update(data).eq("id", id);
        if (error) {
          console.error("[admin/crud] update", table, id, error);
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ success: true });
      }
      case "upsert": {
        const onConflict = data._onConflict || "id";
        const { _onConflict, ...upsertData } = data;
        void _onConflict;
        const { error } = await admin
          .from(table)
          .upsert(upsertData, { onConflict });
        if (error) {
          console.error("[admin/crud] upsert", table, error);
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ success: true });
      }
      case "delete": {
        const { error } = await admin.from(table).delete().eq("id", id);
        if (error) {
          console.error("[admin/crud] delete", table, id, error);
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ success: true });
      }
      case "select": {
        const { data: result, error } = await admin
          .from(table)
          .select("*")
          .order(ORDER_COLUMNS.has(orderBy) ? orderBy : "sort_order", {
            ascending: ascending !== false,
          });
        if (error) {
          console.error("[admin/crud] select", table, error);
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json(result);
      }
      default:
        return NextResponse.json({ error: "Invalid operation" }, { status: 400 });
    }
  } catch (err) {
    console.error("[admin/crud] failed", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
