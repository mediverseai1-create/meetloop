import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cards, Cta, Heading, Hero, Rows, Section } from "@/components/sections";
import { useCases } from "@/content/usecases";

export const generateStaticParams = () => useCases.map((s) => ({ slug: s.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const u = useCases.find((x) => x.slug === slug);
  return u ? { title: u.name, description: u.text } : {};
}

export default async function UseCasePage({ params }: P) {
  const { slug } = await params;
  const u = useCases.find((x) => x.slug === slug);
  if (!u) notFound();
  return (
    <>
      <Hero chip="Use case" title={u.title} text={u.text} />
      <Section><Rows rows={u.steps.map(([title, text, visual], i) => ({ chip: `Step ${i + 1}`, title, text, visual }))} /></Section>
      <Section tone="mist"><Heading title="Other use cases" /><div className="mt-10"><Cards cols={4} items={useCases.filter((x) => x.slug !== u.slug).map((x) => ({ title: x.name, text: x.note, href: `/use-case/${x.slug}` }))} /></div></Section>
      <Cta />
    </>
  );
}
