import { addWebhook, createApiKey, revokeKey, saveSlack } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Delete, Field, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Integrations() {
  const s = await getSession();
  const [keys, hooks] = s.isAdmin ? await Promise.all([s.db.from("api_keys").select("id,name,prefix,revoked,created_at").order("created_at", { ascending: false }), s.db.from("webhooks").select("*").order("created_at")]) : [{ data: [] }, { data: [] }];
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (
    <>
      <Title title="Integrations" sub={s.isAdmin ? "Connect MeetLoop to the rest of your stack." : "Only admins can change integrations."} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="API and MCP keys (Pro)">
          <ul className="mb-4 space-y-2">{(keys.data ?? []).map((k) => <li key={k.id} className="flex justify-between gap-3"><span><b>{k.name}</b> <code className="text-xs">{k.prefix}…</code></span>{k.revoked ? <span className="text-muted">Revoked</span> : <form action={revokeKey}><input type="hidden" name="id" value={k.id} /><Submit className="cursor-pointer text-xs text-[#b42318]">Revoke</Submit></form>}</li>)}</ul>
          <ActionForm action={createApiKey} reset={false} className="flex gap-2"><input className="field" name="name" placeholder="Key name" aria-label="Key name" /><Submit>Create key</Submit></ActionForm>
          <p className="mt-3 break-all text-xs text-muted">REST: {site}/api/v1/deals, /calls, /tasks, /contacts. MCP: {site}/api/mcp. Send “Authorization: Bearer &lt;key&gt;”.</p>
        </Panel>
        <Panel title="Webhooks (Pro)">
          <ul className="mb-4 space-y-3">{(hooks.data ?? []).map((h) => <li key={h.id}><div className="flex justify-between gap-3"><span className="break-all">{h.url}</span><Delete table="webhooks" id={h.id} /></div><p className="break-all text-xs text-muted">Signing secret: {h.secret}</p></li>)}</ul>
          <ActionForm action={addWebhook} reset className="flex gap-2"><input className="field" name="url" placeholder="https://example.com/hook" aria-label="Webhook URL" required /><Submit>Add</Submit></ActionForm>
          <p className="mt-3 text-xs text-muted">Events: call.processed, deal.field_approved. Header X-MeetLoop-Signature is an HMAC-SHA256 of the body.</p>
        </Panel>
        <Panel title="Slack (paid plans)">
          {s.isAdmin && <ActionForm action={saveSlack} className="space-y-3"><Field label="Incoming webhook URL (leave empty to disconnect)" name="url" defaultValue={s.org.slack_webhook_url ?? ""} placeholder="https://hooks.slack.com/services/…" /><Submit>Save</Submit></ActionForm>}
          <p className="mt-3 text-xs text-muted">{s.org.slack_webhook_url ? "Connected. Call summaries are posted to Slack." : "Not connected."}</p>
        </Panel>
        <Panel title="Files"><p className="text-muted">Upload transcripts or audio on the Add a call page. Import and export CSV from Deals, Contacts, Accounts and Tasks.</p></Panel>
      </div>
    </>
  );
}
