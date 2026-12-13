import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cards, Cta, Faq, Heading, Hero, Numbered, Rows, Screen, Section } from "@/components/sections";
import { allFeatures, hubs } from "@/content/product";

export const dynamicParams = false;
export const generateStaticParams = () => allFeatures.map((f) => ({ hub: f.hub.slug, feature: f.slug }));
type P = { params: Promise<{ hub: string; feature: string }> };
const find = async ({ params }: P) => {
  const { hub, feature } = await params;
  const h = hubs.find((x) => x.slug === hub);
  return { h, f: h?.features.find((x) => x.slug === feature) };
};
export async function generateMetadata(p: P): Promise<Metadata> {
  const { f } = await find(p);
  return f ? { title: f.name, description: f.intro } : {};
}

export default async function FeaturePage(p: P) {
  const { h, f } = await find(p);
  if (!h || !f) notFound();
  const facts: [string, string][] = [["0", "Bots joining your meetings"], [String(f.blocks.length), "Core capabilities on this page"], ["3", "Steps from start to result"], ["$0", "To try it on the Free plan"]];
  return (
    <>
      <Hero chip={f.chip} title={f.title} text={f.intro} />
      <Screen kind={f.visual} />
      <Section><Heading title={f.problem[0]} text={f.problem[1]} /></Section>
      <Section tone="mist">
        <Heading title={`${f.name} without the manual work`} />
        <div className="mt-14"><Rows rows={f.blocks.map(([chip, title, text, points], i) => ({ chip, title, text, points, visual: i === 0 ? f.visual : h.tabs[(i + 1) % h.tabs.length][2] }))} /></div>
        <div className="mt-16 grid grid-cols-2 gap-5 lg:grid-cols-4">{facts.map(([a, b]) => <div key={b} className="card text-center"><p className="font-head text-4xl font-semibold text-brand">{a}</p><p className="mt-2 text-sm text-muted">{b}</p></div>)}</div>
      </Section>
      <Section><Heading title="From start to result in three steps" /><div className="mt-10"><Numbered steps={f.steps} /></div></Section>
      <Section tone="mist">
        <Heading title={`More from ${h.short}`} />
        <div className="mt-10"><Cards items={h.features.filter((x) => x.slug !== f.slug).slice(0, 3).map((x) => ({ title: x.name, text: x.note, href: `/${h.slug}/${x.slug}` }))} /></div>
      </Section>
      <Section>
        <Heading title="Who gets the most from it" />
        <div className="mt-10"><Cards items={[{ title: "Sellers", text: "Less typing after calls and a clear next step.", href: "/solutions/account-executives" }, { title: "Sales leaders", text: "Evidence behind the numbers and the coaching.", href: "/solutions/sales-leaders" }, { title: "Customer success", text: "Promises and concerns that do not get lost.", href: "/solutions/customer-success-leaders" }]} /></div>
      </Section>
      <Section tone="mist"><Heading title="Frequently asked questions" /><div className="mt-10"><Faq items={f.faq} /></div></Section>
      <Section>
        <Heading title="Further reading" />
        <div className="mt-10"><Cards items={[{ title: "Playbooks", text: "Routines your team can run this week.", href: "/playbooks" }, { title: "Glossary", text: "Sales and meeting terms in plain words.", href: "/glossary" }, { title: "Help documentation", text: "Step-by-step product instructions.", href: "/help" }]} /></div>
        <p className="mt-8 text-center"><Link href={`/${h.slug}`} className="font-semibold text-brand">← All of {h.name}</Link></p>
      </Section>
      <Cta />
    </>
  );
}
