import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { Cards, Cta, Faq, Heading, Numbered, Rows, Section } from "@/components/sections";
import { comparisons } from "@/content/compare";

export const generateStaticParams = () => comparisons.map((f) => ({ slug: f.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const c = comparisons.find((x) => x.slug === slug);
  return c ? { title: `MeetLoop vs. ${c.name}`, description: c.text } : {};
}

export default async function ComparePage({ params }: P) {
  const { slug } = await params;
  const c = comparisons.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <>
      <section className="dot-grid bg-ink py-16 text-white lg:py-20">
        <div className="wrap grid items-start gap-10 lg:grid-cols-2">
          <div>
            <span className="chip">{c.name} alternative</span>
            <h1 className="h1-sm mt-6">{c.title}</h1>
            <p className="mt-5 text-lg text-white/70">{c.text}</p>
            <ul className="mt-8 space-y-3">{["Published flat pricing", "Free plan and 14-day Pro trial", "Keep your current recorder", "CSV export whenever you want"].map((x) => <li key={x} className="flex gap-3"><span className="text-[#10b981]">✓</span>{x}</li>)}</ul>
          </div>
          <div className="rounded-2xl bg-white p-7 text-ink"><h2 className="mb-5 font-head text-xl">See MeetLoop on your own calls</h2><LeadForm kind="demo" cta="Request a walkthrough" message="What do you use today?" /></div>
        </div>
      </section>
      <Section><Heading title={`Why would a team choose MeetLoop over ${c.name}?`} /><div className="mt-10"><Cards cols={2} items={c.reasons.map(([title, text]) => ({ title, text }))} /></div></Section>
      <Section tone="mist">
        <Heading title={`How does MeetLoop compare with ${c.name}?`} text={`${c.them} Products change, so confirm details with the vendor.`} />
        <div className="mt-10 overflow-x-auto rounded-2xl border border-line bg-white"><table className="table-a min-w-[640px]"><thead><tr><th></th><th>MeetLoop</th><th>{c.name}</th></tr></thead>
          <tbody>{c.rows.map(([a, b, d]) => <tr key={a}><td className="font-semibold">{a}</td><td>{b}</td><td className="text-muted">{d}</td></tr>)}</tbody></table></div>
      </Section>
      <Section>
        <Heading title="What MeetLoop does for a revenue team" />
        <div className="mt-12"><Rows rows={[
          { title: "Notes that organise themselves", text: "Topics, objections and next steps in the same shape every time.", visual: "notes" },
          { title: "Scoring on your own rubric", text: "Each rating quotes the moment behind it.", visual: "scorecard" },
          { title: "A forecast you can trace", text: "Totals from your records, flags beside them.", visual: "forecast" },
          { title: "Booking and routing", text: "Turn interest into a meeting without the thread.", visual: "routing" },
        ]} /></div>
      </Section>
      <Section tone="mist"><Heading title="Which should you choose?" /><div className="mt-10"><Cards cols={2} items={[{ title: `${c.name} may suit you if`, text: c.theyWin }, { title: "MeetLoop may suit you if", text: c.weWin }]} /></div></Section>
      <Section><Heading title={`How do you move from ${c.name}?`} /><div className="mt-10"><Numbered steps={[["Export", `Download the transcripts you want to keep from ${c.name}.`], ["Import", "Add deals by CSV and upload recent calls."], ["Run both", "Compare the output for two weeks before deciding."]]} /></div></Section>
      <Section tone="mist"><Heading title="Frequently asked questions" /><div className="mt-10"><Faq items={[["Can I use both?", `Yes. If ${c.name} gives you a transcript, upload it into MeetLoop.`], ["Is history imported automatically?", "No. You upload the files you want; there is no direct connector."], ["Is there a contract?", "Plans are monthly."]]} /></div></Section>
      <Cta />
    </>
  );
}
