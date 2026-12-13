import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Cards, Cta, Heading, Hero, Numbered, Section } from "@/components/sections";
import { allIntegrations } from "@/content/integrations";

export const generateStaticParams = () => allIntegrations.map((i) => ({ slug: i.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const i = allIntegrations.find((x) => x.slug === slug);
  return i ? { title: `MeetLoop with ${i.name}`, description: i.how } : {};
}
export default async function Integration({ params }: P) {
  const { slug } = await params;
  const i = allIntegrations.find((x) => x.slug === slug);
  if (!i) notFound();
  return (<>
    <Hero chip={i.category.name} title={`Use MeetLoop with ${i.name}`} text={`${i.how}. This is a file, CSV or webhook connection, not an app listed by ${i.name}.`} />
    <Section><Heading title="Set it up in three steps" /><div className="mt-10"><Numbered steps={[["Prepare", i.steps[0]], ["Connect", i.steps[1]], ["Use", i.steps[2]]]} /></div></Section>
    <Section tone="mist"><Heading title="What you get" /><div className="mt-10"><Cards items={[{ title: "Structured notes", text: "Every conversation summarised the same way." }, { title: "Follow-through", text: "Tasks, drafts and suggested updates." }, { title: "Shared history", text: "Searchable by your whole workspace." }]} /></div></Section>
    <Section><Heading title={`More ${i.category.name.toLowerCase()} connections`} /><div className="mt-10"><Cards items={i.category.items.filter((x) => x.slug !== i.slug).map((x) => ({ title: x.name, text: x.how, href: `/integrations/${x.slug}` }))} /></div></Section>
    <Cta />
  </>);
}
