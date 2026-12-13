import { Panel, Title } from "@/components/app/server";
import { PLAN_LIST } from "@/lib/plans";
import { getSession } from "@/lib/session";

export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const s = await getSession();
  const wanted = (await searchParams).plan;
  const month = new Date().toISOString().slice(0, 7) + "-01";
  const { data } = await s.db.from("usage_events").select("kind,credits").gte("created_at", month);
  const credits = (data ?? []).reduce((t, x) => t + x.credits, 0);
  const calls = (data ?? []).filter((x) => x.kind === "call").length;
  const payLink = (link: string) => `${link}?client_reference_id=${s.orgId}&prefilled_email=${encodeURIComponent(s.user.email ?? "")}`;
  return (
    <>
      <Title title="Billing and usage" sub={`Current plan: ${s.plan.name}. Usage resets on the first of each month (UTC).${s.trial ? " Your 14-day trial of Pro features is active." : ""}`} />
      {s.subscription?.status === "past_due" && <p role="alert" className="mb-4 border border-[#b42318] bg-[#fee4e2] p-3">Your last payment failed, so Free limits apply until it succeeds.</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {[["AI credits", credits, s.plan.credits], ["Processed calls", calls, s.plan.calls]].map(([label, used, max]) => (
          <Panel key={label as string} title={label as string}><p className="serif text-3xl">{used} <span className="text-base text-muted">of {max}</span></p><div className="mt-2 h-2 bg-cream"><div className="h-2 bg-bright" style={{ width: `${Math.min(100, (Number(used) / Number(max)) * 100)}%` }} /></div></Panel>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLAN_LIST.map((p) => (
          <div key={p.id} className={`card flex flex-col ${wanted === p.id ? "outline outline-2 outline-bright" : ""}`}>
            <h2 className="h3">{p.name}</h2><p className="serif mt-2 text-3xl">${p.price}<span className="font-sans text-xs text-muted"> / month</span></p>
            <ul className="mt-3 flex-1 space-y-1 text-muted">{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
            {s.plan.id === p.id ? <p className="btn-outline mt-4">Current plan</p>
              : p.link && s.isAdmin && s.plan.id === "free" ? <a className="btn-navy mt-4" href={payLink(p.link)}>Upgrade to {p.name}</a>
              : p.price > 0 && <p className="mt-4 text-center text-xs text-muted">{!s.isAdmin ? "Ask an admin to change plan." : !p.link ? "Payment link not configured." : "To switch from a paid plan, contact us so you are not billed twice."}</p>}
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">After paying on Stripe, your plan changes once Stripe confirms the payment, usually within a minute. Refresh this page. Manage or cancel your subscription from your Stripe receipt or by contacting us.</p>
    </>
  );
}
