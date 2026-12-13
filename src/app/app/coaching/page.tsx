import { Docs, Generate, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Page() {
  const s = await getSession();
  const [options, docs] = await Promise.all([
    s.db.from("calls").select("id,title").order("created_at", { ascending: false }).limit(100),
    s.db.from("outputs").select("*").eq("kind", "coaching").order("created_at", { ascending: false }).limit(50),
  ]);
  return (
    <>
      <Title title="Coaching" sub="A review of one call with one thing to practise. 10 credits, Pro." />
      <Panel className="mb-6"><Generate kind="coaching" field="call_id" options={(options.data ?? []).map((o: Record<string, string>) => ({ id: o.id, name: o.title }))} label="Call" cta="Review call" /></Panel>
      <Docs docs={docs.data ?? []} />
    </>
  );
}
