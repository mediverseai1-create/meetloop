import { NextResponse } from "next/server";
import { authKey } from "@/lib/apikey";

// Minimal stateless MCP server (Streamable HTTP, JSON responses) with read-only tools.
const tools = [
  { name: "search_deals", description: "List deals, optionally filtered by name", inputSchema: { type: "object", properties: { query: { type: "string" } } } },
  { name: "list_calls", description: "Recent call summaries, optionally for one deal", inputSchema: { type: "object", properties: { deal_id: { type: "string" } } } },
  { name: "list_open_tasks", description: "Open tasks", inputSchema: { type: "object", properties: {} } },
];

export async function POST(req: Request) {
  const auth = await authKey(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const msg = await req.json().catch(() => null);
  if (!msg?.method) return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, { status: 400 });
  if (msg.id === undefined) return new Response(null, { status: 202 });
  const reply = (result: unknown) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, result });
  const fail = (code: number, message: string) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, error: { code, message } });

  if (msg.method === "initialize") return reply({ protocolVersion: msg.params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "meetloop", version: "1.0.0" } });
  if (msg.method === "ping") return reply({});
  if (msg.method === "tools/list") return reply({ tools });
  if (msg.method !== "tools/call") return fail(-32601, "Method not found");

  const { name, arguments: a = {} } = msg.params ?? {};
  let q;
  if (name === "search_deals") {
    q = auth.db.from("deals").select("id,name,stage,amount,close_date,next_step").eq("org_id", auth.orgId).limit(50);
    if (a.query) q = q.ilike("name", `%${String(a.query).replace(/[%_\\]/g, "\\$&")}%`);
  } else if (name === "list_calls") {
    q = auth.db.from("calls").select("id,title,call_date,deal_id,summary").eq("org_id", auth.orgId).eq("status", "ready").order("call_date", { ascending: false }).limit(20);
    if (a.deal_id) q = q.eq("deal_id", String(a.deal_id));
  } else if (name === "list_open_tasks") {
    q = auth.db.from("tasks").select("title,owner,due_date,deal_id").eq("org_id", auth.orgId).eq("done", false).limit(100);
  } else return fail(-32602, "Unknown tool");
  const { data, error } = await q;
  if (error) return reply({ content: [{ type: "text", text: "Query failed" }], isError: true });
  return reply({ content: [{ type: "text", text: JSON.stringify(data) }] });
}
