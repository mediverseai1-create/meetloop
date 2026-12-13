import { NextResponse } from "next/server";
import { z } from "zod";
import { authKey } from "@/lib/apikey";
import { processCall, spend, UserError } from "@/lib/core";

type P = { params: Promise<{ resource: string }> };
const cols: Record<string, string> = {
  deals: "id,name,stage,amount,close_date,next_step,decision_maker,budget,competitor,updated_at",
  calls: "id,title,call_date,deal_id,status,summary,created_at",
  tasks: "id,title,owner,due_date,done,deal_id",
  contacts: "id,name,email,title,role,deal_id",
};

export async function GET(req: Request, { params }: P) {
  const auth = await authKey(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { resource } = await params;
  if (!Object.hasOwn(cols, resource)) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  const { data, error } = await auth.db.from(resource).select(cols[resource]).eq("org_id", auth.orgId).order("created_at", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: "Query failed" }, { status: 500 });
  return NextResponse.json({ data });
}

const body = z.object({ title: z.string().min(1).max(200), transcript: z.string().min(40).max(200_000), deal_id: z.string().uuid().optional() });

export async function POST(req: Request, { params }: P) {
  const auth = await authKey(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if ((await params).resource !== "calls") return NextResponse.json({ error: "Only calls can be created" }, { status: 405 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Send title and transcript (40+ characters)" }, { status: 400 });
  try { await spend(auth.orgId, "call", auth.plan); }
  catch (e) { if (e instanceof UserError) return NextResponse.json({ error: e.message }, { status: 429 }); throw e; }
  const { data, error } = await auth.db.from("calls").insert({ org_id: auth.orgId, ...parsed.data }).select("id").single();
  if (error) return NextResponse.json({ error: "Could not save. Check deal_id." }, { status: 400 });
  await processCall(auth.db, auth.orgId, data.id);
  const done = await auth.db.from("calls").select(cols.calls).eq("org_id", auth.orgId).eq("id", data.id).single();
  return NextResponse.json({ data: done.data }, { status: 201 });
}
