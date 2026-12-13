import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cards, Cta, Faq, Heading, Hero, Section, SecurityBand } from "@/components/sections";
import { Visual } from "@/components/visuals";
import { solutions } from "@/content/solutions";

export const generateStaticParams = () => solutions.map((s) => ({ slug: s.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = solutions.find((x) => x.slug === slug);
  return s ? { title: `For ${s.name}`, description: s.text } : {};
}

export default async function SolutionPage({ params }: P) {
  const { slug } = await params;
  const s = solutions.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <>
      <Hero chip={`For ${s.name}`} title={s.title} text={s.text} />
      <Section>
        <Heading title={s.heading} />
        <div className="mt-12 grid gap-6 md:grid-cols-2">{s.cards.map(([a, b, v]) => <div key={a} className="reveal card !p-0 overflow-hidden"><div className="bg-mist p-4 lg:p-6"><Visual kind={v} /></div><div className="p-6"><h3 className="font-head text-xl font-semibold">{a}</h3><p className="mt-2 text-muted">{b}</p></div></div>)}</div>
      </Section>
      <Section tone="mist"><Heading title={`What ${s.name.toLowerCase()} get from one shared record`} /><div className="mt-10"><Cards cols={4} items={s.gains.map(([title, text]) => ({ title, text }))} /></div></Section>
      <Section>
        <Heading title="Why teams like yours would choose MeetLoop" />
        <div className="mt-10"><Cards items={[{ title: "Fits your current tools", text: "Bring recordings and records in, send results out.", href: "/integrations" }, { title: "Published, flat pricing", text: "Free, $47 or $57 a month per workspace.", href: "/pricing" }, { title: "You stay in control", text: "Nothing is sent or changed without a person.", href: "/security" }]} /></div>
      </Section>
      <SecurityBand />
      <Section tone="mist"><Heading title="Frequently asked questions" /><div className="mt-10"><Faq items={s.faq} /></div></Section>
      <Cta />
    </>
  );
}
