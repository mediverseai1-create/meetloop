"use client";
import { useActionState } from "react";
import { submitLead } from "@/app/actions/lead";

export default function LeadForm({ kind, cta, message }: { kind: string; cta: string; message: string }) {
  const [state, action, pending] = useActionState(submitLead, null);
  if (state?.ok) return <p role="status" className="rounded-lg border border-line bg-mist p-5 text-ink">Thanks. Your message has been received and we will reply by email.</p>;
  return (
    <form action={action} className="space-y-4 text-left">
      <input type="hidden" name="kind" value={kind} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="block"><span className="label">Name</span><input className="field" name="name" required maxLength={120} /></label>
      <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required maxLength={200} /></label>
      <label className="block"><span className="label">Company</span><input className="field" name="company" maxLength={160} /></label>
      <label className="block"><span className="label">{message}</span><textarea className="field" name="message" rows={4} required maxLength={3000} /></label>
      {state?.error && <p role="alert" className="text-[#b42318]">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Sending…" : cta}</button>
    </form>
  );
}
