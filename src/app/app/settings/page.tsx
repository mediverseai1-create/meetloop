import { invite, removeMember, saveSettings } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Settings() {
  const s = await getSession();
  const [members, invites] = await Promise.all([s.db.from("memberships").select("*").order("created_at"), s.isAdmin ? s.db.from("invites").select("*") : Promise.resolve({ data: [] })]);
  return (
    <>
      <Title title="Settings" sub={`Signed in as ${s.user.email}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Workspace">
          <ActionForm action={saveSettings} className="space-y-3">
            <Field label="Workspace name" name="name" defaultValue={s.org.name} disabled={!s.isAdmin} />
            <Select label="Currency" name="currency" value={s.org.currency} options={["USD", "EUR", "GBP", "CAD", "AUD", "NGN", "INR"].map((x) => ({ id: x, name: x }))} />
            <label className="block"><span className="label">Writing style for emails</span><textarea className="field" name="writing_notes" rows={3} defaultValue={s.org.writing_notes} /></label>
            <label className="block"><span className="label">What every summary should pay attention to</span><textarea className="field" name="summary_focus" rows={3} defaultValue={s.org.summary_focus} placeholder="MEDDPICC, rollout concerns…" /></label>
            {s.isAdmin && <Submit>Save settings</Submit>}
          </ActionForm>
        </Panel>
        <Panel title={`Team (${members.data?.length ?? 0} of ${s.plan.seats})`}>
          <ul className="mb-4 divide-y divide-line">
            {(members.data ?? []).map((m) => <li key={m.user_id} className="flex justify-between gap-3 py-2"><span><b>{m.full_name || m.email}</b><span className="block text-xs text-muted">{m.email} · {m.role}</span></span>{s.isAdmin && m.role !== "owner" && <form action={removeMember}><input type="hidden" name="user_id" value={m.user_id} /><Submit className="cursor-pointer text-xs text-[#b42318]">Remove</Submit></form>}</li>)}
            {(invites.data ?? []).map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.email}<span className="block text-xs text-muted">Invited · {i.role}</span></span><form action={removeMember}><input type="hidden" name="invite" value={i.id} /><Submit className="cursor-pointer text-xs text-[#b42318]">Cancel</Submit></form></li>)}
          </ul>
          {s.isAdmin && <ActionForm action={invite} reset className="flex flex-wrap items-end gap-2"><div className="min-w-48 flex-1"><Field label="Invite by email" name="email" type="email" required /></div><Select label="Role" name="role" options={[{ id: "member", name: "Member" }, { id: "admin", name: "Admin" }]} /><Submit>Invite</Submit></ActionForm>}
        </Panel>
      </div>
    </>
  );
}
