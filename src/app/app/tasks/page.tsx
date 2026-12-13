import { addRecord } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Field, Panel, Select, TaskList, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Tasks() {
  const s = await getSession();
  const [open, done, deals] = await Promise.all([
    s.db.from("tasks").select("*, deals(name)").eq("done", false).order("due_date", { ascending: true, nullsFirst: false }),
    s.db.from("tasks").select("*, deals(name)").eq("done", true).order("created_at", { ascending: false }).limit(50),
    s.db.from("deals").select("id,name").order("name"),
  ]);
  return (
    <>
      <Title title="Tasks" sub="Promises from your calls, plus anything you add."><a className="btn-outline !h-10" href="/api/export/tasks">Export CSV</a></Title>
      <Panel className="mb-6" title="New task">
        <ActionForm action={addRecord} reset className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="table" value="tasks" />
          <Field label="Task" name="title" required /><Field label="Due" name="due_date" type="date" />
          <Select label="Owner" name="owner" options={[{ id: "us", name: "Us" }, { id: "buyer", name: "Buyer" }]} />
          <Select label="Deal" name="deal_id" options={deals.data ?? []} blank="None" />
          <Submit>Add</Submit>
        </ActionForm>
      </Panel>
      <div className="space-y-6"><Panel title={`Open (${open.data?.length ?? 0})`}><TaskList tasks={open.data ?? []} /></Panel><Panel title="Recently done"><TaskList tasks={done.data ?? []} /></Panel></div>
    </>
  );
}
