import Link from "next/link";
import { addRecord } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, money, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Accounts() {
  const s = await getSession();
  const { data } = await s.db.from("accounts").select("*, deals(id,name,amount,stage), contacts(id)").order("name");
  return (
    <>
      <Title title="Accounts" sub="Companies you sell to."><a className="btn-outline !h-10" href="/api/export/accounts">Export CSV</a></Title>
      {!data?.length ? <Empty>No accounts yet.</Empty> : (
        <div className="overflow-x-auto border border-line bg-white"><table className="table-a min-w-[600px]"><thead><tr><th>Account</th><th>Deals</th><th>People</th><th>Total value</th><th></th></tr></thead>
          <tbody>{data.map((a) => <tr key={a.id}><td><b>{a.name}</b><p className="text-xs text-muted">{a.domain}</p></td><td>{a.deals.map((d: { id: string; name: string }) => <Link key={d.id} className="mr-2 text-blue" href={`/app/deals/${d.id}`}>{d.name}</Link>)}</td><td>{a.contacts.length}</td><td>{money(a.deals.reduce((t: number, d: { amount: number }) => t + Number(d.amount), 0), s.org.currency)}</td><td><Delete table="accounts" id={a.id} /></td></tr>)}</tbody></table></div>
      )}
      <Panel className="mt-6 max-w-xl" title="New account">
        <ActionForm action={addRecord} reset className="space-y-3"><input type="hidden" name="table" value="accounts" /><Field label="Name" name="name" required /><Field label="Website" name="domain" /><Field label="Notes" name="notes" /><Submit>Add account</Submit></ActionForm>
      </Panel>
    </>
  );
}
