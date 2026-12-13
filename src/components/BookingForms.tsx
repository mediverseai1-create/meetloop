"use client";
import { useActionState, useEffect, useState } from "react";
import { book, route } from "@/app/actions/booking";

const fmt = (s: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, o).format(new Date(s));

export function BookingForm({ slug, slots, name }: { slug: string; slots: string[]; name?: string }) {
  const [state, action, pending] = useActionState(book, null);
  const [mounted, setMounted] = useState(false);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  useEffect(() => setMounted(true), []);
  if (!mounted) return <p className="text-muted">Loading times in your time zone…</p>;
  if (state?.booked) return (
    <div role="status" className="rounded-xl bg-[#e9fdf6] p-6">
      <p className="font-head text-xl font-semibold">You are booked.</p>
      <p className="mt-2">{fmt(state.booked.starts_at, { dateStyle: "full", timeStyle: "short" })}</p>
      <a className="btn mt-5" href={`/book/${slug}/ics?id=${state.booked.key}`}>Add to calendar</a>
    </div>
  );
  const days = new Map<string, string[]>();
  for (const s of slots) { const k = fmt(s, { weekday: "short", month: "short", day: "numeric" }); days.set(k, [...(days.get(k) ?? []), s]); }
  if (!days.size) return <p className="text-muted">There are no open times in the next two weeks.</p>;
  const current = days.has(day) ? day : [...days.keys()][0];
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="slug" value={slug} /><input type="hidden" name="slot" value={slot} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex gap-2 overflow-x-auto pb-2">{[...days.keys()].map((d) => <button type="button" key={d} onClick={() => setDay(d)} className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-sm font-semibold ${d === current ? "border-ink bg-ink text-white" : "border-line"}`}>{d}</button>)}</div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{days.get(current)!.map((s) => <button type="button" key={s} onClick={() => setSlot(s)} aria-pressed={slot === s} className={`cursor-pointer rounded-lg border py-2 text-sm font-semibold ${slot === s ? "border-brand bg-brand text-white" : "border-line text-brand hover:border-brand"}`}>{fmt(s, { hour: "2-digit", minute: "2-digit" })}</button>)}</div>
      <p className="text-xs text-soft">Times are shown in {Intl.DateTimeFormat().resolvedOptions().timeZone}.</p>
      <label className="block"><span className="label">Your name</span><input className="field" name="name" defaultValue={name} required maxLength={120} /></label>
      <label className="block"><span className="label">Email</span><input className="field" type="email" name="email" required maxLength={200} /></label>
      <label className="block"><span className="label">Anything to prepare? (optional)</span><textarea className="field" name="notes" rows={3} maxLength={1000} /></label>
      {state?.error && <p role="alert" className="text-[#b42318]">{state.error}</p>}
      <button className="btn w-full" disabled={pending || !slot}>{pending ? "Booking…" : slot ? `Confirm ${fmt(slot, { hour: "2-digit", minute: "2-digit" })}` : "Choose a time"}</button>
    </form>
  );
}

export function RoutingForm({ slug, questions }: { slug: string; questions: string[] }) {
  const [state, action, pending] = useActionState(route, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="block"><span className="label">Your name</span><input className="field" name="name" required maxLength={120} /></label>
      <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required maxLength={200} /></label>
      {questions.map((q, i) => <label key={q} className="block"><span className="label">{q}</span><input className="field" name={`q${i}`} required maxLength={500} /></label>)}
      {state?.error && <p role="alert" className="rounded-lg bg-mist p-3">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Sending…" : "Continue"}</button>
    </form>
  );
}
