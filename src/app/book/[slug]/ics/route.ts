import { icsFile } from "@/lib/logic";
import { configured, supabaseAdmin } from "@/lib/supabase";

// The booking id is an unguessable UUID that only the person who booked receives.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!configured() || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const { data: b } = await supabaseAdmin().from("bookings").select("id,starts_at,ends_at,booking_pages(name)").eq("id", id).eq("status", "booked").maybeSingle();
  if (!b) return new Response("Not found", { status: 404 });
  const title = (b.booking_pages as unknown as { name: string } | null)?.name ?? "Meeting";
  return new Response(icsFile({ id: b.id, title, starts_at: b.starts_at, ends_at: b.ends_at }), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="meeting.ics"' } });
}
