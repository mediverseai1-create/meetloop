import { toCsv } from "@/lib/logic";
import { configured, supabaseServer } from "@/lib/supabase";

const cols: Record<string, string[]> = {
  deals: ["name", "stage", "amount", "close_date", "next_step", "decision_maker", "budget", "competitor"],
  contacts: ["name", "email", "title", "role"],
  tasks: ["title", "owner", "due_date", "done"],
  accounts: ["name", "domain", "notes"],
};

export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!configured() || !Object.hasOwn(cols, kind)) return new Response("Not found", { status: 404 });
  const db = await supabaseServer();
  if (!(await db.auth.getUser()).data.user) return new Response("Unauthorized", { status: 401 });
  const { data } = await db.from(kind).select(cols[kind].join(",")).limit(5000); // RLS scopes to the workspace
  return new Response(toCsv((data ?? []) as unknown as Record<string, unknown>[], cols[kind]), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="meetloop-${kind}.csv"` },
  });
}
