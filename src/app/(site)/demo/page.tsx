import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = { title: "Schedule a demo" };
export default function Demo() {
  return (
    <section className="py-14 lg:py-20"><div className="wrap grid items-start gap-12 lg:grid-cols-2">
      <div>
        <h1 className="h1-sm">See MeetLoop in action</h1>
        <p className="lead mt-5">Bring one real workflow. We will walk through it from booking to forecast.</p>
        <ul className="mt-8 space-y-4">{["Turn a recording into notes, tasks and a follow-up", "Publish a booking page and route an enquiry", "Score a call against your own checklist", "See which deals in the forecast lack a next step"].map((x) => <li key={x} className="flex gap-3"><span className="text-leaf">✓</span>{x}</li>)}</ul>
      </div>
      <div className="card !p-8 shadow-xl"><LeadForm kind="demo" cta="Schedule demo" message="How many people would use MeetLoop, and for what?" /></div>
    </div></section>
  );
}
