import Link from "next/link";
import { cancelBooking, createBookingPage } from "@/app/actions/revenue";
import { ActionForm, CopyButtons, Submit } from "@/components/app/ui";
import { Delete, Empty, Field, Panel, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default async function Scheduler() {
  const s = await getSession();
  const [pages, bookings, members] = await Promise.all([
    s.db.from("booking_pages").select("*").order("created_at", { ascending: false }),
    s.db.from("bookings").select("*, booking_pages(name,timezone)").eq("status", "booked").gte("ends_at", new Date().toISOString()).order("starts_at").limit(50),
    s.db.from("memberships").select("user_id,full_name,email"),
  ]);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const who = (id: string) => { const m = members.data?.find((x) => x.user_id === id); return m?.full_name || m?.email || "Teammate"; };
  return (
    <>
      <Title title="Scheduler" sub="Booking pages, round-robin hosts and upcoming meetings." />
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Panel title="Upcoming meetings">
            {bookings.data?.length ? <ul className="divide-y divide-line">{bookings.data.map((b) => {
              const zone = b.booking_pages?.timezone ?? "UTC";
              const when = `${new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: zone }).format(new Date(b.starts_at))} (${zone})`;
              const reminder = `Hi ${b.name},\n\nA quick reminder of our ${b.booking_pages?.name} on ${when}.\n\nSee you then.`;
              return <li key={b.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div><p className="font-semibold">{b.name} · {b.booking_pages?.name}</p><p className="text-muted">{when}</p><p className="text-xs text-muted">{b.email} · host {who(b.host_id)}{b.notes && ` · ${b.notes}`}</p></div>
                <div className="flex gap-2">
                  <a className="btn-outline !h-8 !px-3 text-xs" href={`mailto:${b.email}?subject=${encodeURIComponent(`Reminder: ${b.booking_pages?.name}`)}&body=${encodeURIComponent(reminder)}`}>Remind</a>
                  <form action={cancelBooking}><input type="hidden" name="id" value={b.id} /><Submit className="btn-outline !h-8 !px-3 text-xs">Cancel</Submit></form>
                </div>
              </li>;
            })}</ul> : <p className="text-muted">No upcoming meetings.</p>}
          </Panel>
          <Panel title="Booking pages">
            {pages.data?.length ? <ul className="space-y-4">{pages.data.map((p) => (
              <li key={p.id} className="rounded-xl border border-line p-4">
                <p className="font-semibold">{p.name}</p>
                <p className="text-xs text-muted">{p.duration} min · {hhmm(p.start_minute)}–{hhmm(p.end_minute)} {p.timezone} · {(p.host_ids as string[]).map(who).join(", ")}</p>
                <Link className="mt-2 block break-all text-blue" href={`/book/${p.slug}`} target="_blank">{site}/book/{p.slug}</Link>
                <div className="mt-2 flex items-center justify-between"><CopyButtons text={`${site}/book/${p.slug}`} /><Delete table="booking_pages" id={p.id} /></div>
              </li>
            ))}</ul> : <Empty>No booking pages yet. Create one to get a shareable link.</Empty>}
          </Panel>
        </div>
        <Panel title="New booking page" className="h-fit">
          <ActionForm action={createBookingPage} reset className="space-y-3">
            <Field label="Name" name="name" placeholder="30 minute intro" required />
            <Field label="Description" name="description" />
            <Field label="Length in minutes" name="duration" type="number" min="10" max="240" defaultValue={30} required />
            <div className="grid grid-cols-2 gap-3"><Field label="From" name="start" type="time" defaultValue="09:00" required /><Field label="To" name="end" type="time" defaultValue="17:00" required /></div>
            <Field label="Time zone" name="timezone" defaultValue="UTC" placeholder="Africa/Lagos" required />
            <fieldset><legend className="label">Days</legend><div className="flex flex-wrap gap-3">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <label key={d} className="flex items-center gap-1"><input type="checkbox" name="days" value={i} defaultChecked={i > 0 && i < 6} />{d}</label>)}</div></fieldset>
            <fieldset><legend className="label">Hosts (more than one makes it round-robin)</legend>{(members.data ?? []).map((m) => <label key={m.user_id} className="flex items-center gap-2"><input type="checkbox" name="hosts" value={m.user_id} defaultChecked={m.user_id === s.user.id} />{m.full_name || m.email}</label>)}</fieldset>
            <Submit>Publish page</Submit>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
