import { addRecord, importCsv } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Contacts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await getSession();
  const q = ((await searchParams).q ?? "").toLowerCase();
  const [c, deals, accounts] = await Promise.all([
    s.db.from("contacts").select("*, deals(name), accounts(name)").order("name").limit(1000),
    s.db.from("deals").select("id,name").order("name"), s.db.from("accounts").select("id,name").order("name"),
  ]);
  const list = (c.data ?? []).filter((x) => `${x.name} ${x.email} ${x.accounts?.name ?? ""}`.toLowerCase().includes(q));
  return (
    <>
      <Title title="Contacts" sub="People on the buying side."><a className="btn-outline !h-10" href="/api/export/contacts">Export CSV</a></Title>
      <form className="mb-4 flex gap-2"><input className="field max-w-xs" name="q" defaultValue={q} placeholder="Search contacts" aria-label="Search" /><button className="btn-outline !h-10">Search</button></form>
      {!list.length ? <Empty>No contacts found.</Empty> : (
        <div className="overflow-x-auto border border-line bg-white"><table className="table-a min-w-[640px]"><thead><tr><th>Name</th><th>Title</th><th>Account</th><th>Deal</th><th></th></tr></thead>
          <tbody>{list.map((x) => <tr key={x.id}><td><b>{x.name}</b><p className="text-xs text-muted">{x.email}</p></td><td>{x.title || x.role}</td><td>{x.accounts?.name}</td><td>{x.deals?.name}</td><td><Delete table="contacts" id={x.id} /></td></tr>)}</tbody></table></div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="New contact"><ActionForm action={addRecord} reset className="grid gap-3 sm:grid-cols-2"><input type="hidden" name="table" value="contacts" /><Field label="Name" name="name" required /><Field label="Email" name="email" type="email" /><Field label="Title" name="title" /><Field label="Role in deal" name="role" /><Select label="Account" name="account_id" options={accounts.data ?? []} blank="None" /><Select label="Deal" name="deal_id" options={deals.data ?? []} blank="None" /><div><Submit>Add contact</Submit></div></ActionForm></Panel>
        <Panel title="Import contacts from CSV"><p className="mb-3 text-xs text-muted">Columns: name, email, title, role.</p><ActionForm action={importCsv} className="flex flex-wrap items-center gap-3"><input type="hidden" name="table" value="contacts" /><input type="file" name="file" accept=".csv" required /><Submit>Import</Submit></ActionForm></Panel>
      </div>
    </>
  );
}
