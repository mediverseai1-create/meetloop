import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cards, Cta, Faq, Heading, Hero, IntegrationBoard, Rows, Section } from "@/components/sections";
import { FeatureTabs } from "@/components/ProductTabs";
import { hubs, TONE } from "@/content/product";

export const dynamicParams = false;
export const generateStaticParams = () => hubs.map((h) => ({ hub: h.slug }));
type P = { params: Promise<{ hub: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { hub } = await params;
  const h = hubs.find((x) => x.slug === hub);
  return h ? { title: h.name, description: h.intro } : {};
}

export default async function HubPage({ params }: P) {
  const { hub } = await params;
  const h = hubs.find((x) => x.slug === hub);
  if (!h) notFound();
  return (
    <>
      <Hero chip={h.name} title={h.title} text={h.pitch} />
      <Section><FeatureTabs items={h.tabs} text={TONE[h.color].text} panel={TONE[h.color].panel} /></Section>
      <Section tone="mist">
        <Heading title={`Everything in ${h.short}, connected to the rest of your revenue work`} />
        <div className="mt-14"><Rows rows={h.features.map((f) => ({ chip: f.chip, title: f.title, text: f.intro, points: f.blocks.map((b) => b[1]), visual: f.visual }))} /></div>
      </Section>
      <Section>
        <Heading title="Go deeper" />
        <div className="mt-10"><Cards items={h.features.map((f) => ({ title: f.name, text: f.note, href: `/${h.slug}/${f.slug}` }))} /></div>
        <p className="mt-10 text-center text-muted">Plans start free. <Link href="/pricing" className="font-semibold text-brand">See pricing →</Link></p>
      </Section>
      <IntegrationBoard />
      <Section><Heading title="Frequently asked questions" /><div className="mt-10"><Faq items={h.features.slice(0, 5).map((f) => f.faq[0])} /></div></Section>
      <Cta />
    </>
  );
}
