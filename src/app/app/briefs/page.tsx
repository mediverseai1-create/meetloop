import { Docs, Generate, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Page() {
  const s = await getSession();
  const [options, docs] = await Promise.all([
    s.db.from("deals").select("id,name").order("created_at", { ascending: false }).limit(100),
    s.db.from("outputs").select("*").eq("kind", "brief").order("created_at", { ascending: false }).limit(50),
  ]);
  return (
    <>
      <Title title="Pre-meeting briefs" sub="One page before you walk in. 10 credits each." />
      <Panel className="mb-6"><Generate kind="brief" field="deal_id" options={(options.data ?? []).map((o: Record<string, string>) => ({ id: o.id, name: o.name }))} label="Deal" cta="Create brief" /></Panel>
      <Docs docs={docs.data ?? []} />
    </>
  );
}
