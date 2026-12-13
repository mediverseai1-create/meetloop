import Link from "next/link";
import { Empty, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Calls({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await getSession();
  const q = (await searchParams).q?.slice(0, 80) ?? "";
  let query = s.db.from("calls").select("id,title,call_date,status,summary, deals(name)").order("call_date", { ascending: false }).order("created_at", { ascending: false }).limit(200);
  if (q) query = query.ilike("title", `%${q.replace(/[%_\\]/g, "\\$&")}%`);
  const { data } = await query;
  return (
    <>
      <Title title="Calls" sub="Every conversation you have added."><Link href="/app/calls/new" className="btn-navy !h-10">+ Add a call</Link></Title>
      <form className="mb-4 flex gap-2"><input className="field max-w-xs" name="q" defaultValue={q} placeholder="Search by title" aria-label="Search calls" /><button className="btn-outline !h-10">Search</button></form>
      {!data?.length ? <Empty>{q ? "No calls match." : "No calls yet. Add a transcript or recording."}</Empty> : (
        <div className="overflow-x-auto border border-line bg-white"><table className="table-a min-w-[640px]"><thead><tr><th>Call</th><th>Deal</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>{data.map((c) => <tr key={c.id}><td><Link className="font-semibold text-blue" href={`/app/calls/${c.id}`}>{c.title}</Link><p className="line-clamp-1 text-xs text-muted">{c.summary?.outcome}</p></td><td>{(c.deals as unknown as { name: string })?.name ?? "—"}</td><td>{c.call_date}</td><td>{c.status}</td></tr>)}</tbody></table></div>
      )}
    </>
  );
}
