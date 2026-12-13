"use client";
import { useActionState } from "react";
import { liveAnswer } from "@/app/actions/revenue";

export default function Live({ deals }: { deals: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(liveAnswer, {});
  return (
    <>
      <form action={action} className="space-y-3">
        <label className="block"><span className="label">What did the buyer just say?</span><textarea className="field" name="question" rows={3} required maxLength={800} placeholder="We already have a tool for this." /></label>
        <label className="block"><span className="label">Deal (optional)</span><select className="field" name="deal_id"><option value="">None</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <button className="btn-navy" disabled={pending}>{pending ? "Thinking…" : "Get a reply (3 credits)"}</button>
      </form>
      {state?.error && <p role="alert" className="mt-3 text-[#b42318]">{state.error}</p>}
      {state?.answer && <p role="status" className="mt-4 whitespace-pre-wrap rounded-xl bg-[#f9f4ff] p-4 text-base">{state.answer}</p>}
    </>
  );
}
