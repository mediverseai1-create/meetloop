import type { Metadata } from "next";
import Link from "next/link";
import { Cta, Hero, Section } from "@/components/sections";
import { routines } from "@/content/library";

export const metadata: Metadata = { title: "Revenue execution", description: "Routines you can run in MeetLoop, by method." };
const methods = ["all", "built-in feature", "prompt", "agent", "weekly routine"];

export default async function Execution({ searchParams }: { searchParams: Promise<{ method?: string }> }) {
  const { method = "all" } = await searchParams;
  const list = routines.filter((r) => method === "all" || r[1] === method);
  return (
    <>
      <Hero chip="Revenue execution" title="Pick a revenue job and run it today" text="Each routine names the job, the method and where in MeetLoop to do it." />
      <Section>
        <div className="flex flex-wrap justify-center gap-2">{methods.map((m) => <Link key={m} href={m === "all" ? "/revenue-execution" : `/revenue-execution?method=${encodeURIComponent(m)}`} className={`rounded-full border px-4 py-1.5 text-sm font-semibold capitalize ${m === method ? "border-ink bg-ink text-white" : "border-line"}`}>{m}</Link>)}</div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">{list.map(([title, m, text, href]) => <Link key={title} href={href} className="card transition hover:-translate-y-1 hover:shadow-lg"><span className="chip">{m}</span><h2 className="mt-4 font-head text-lg font-semibold">{title}</h2><p className="mt-2 text-muted">{text}</p></Link>)}</div>
      </Section>
      <Cta />
    </>
  );
}
