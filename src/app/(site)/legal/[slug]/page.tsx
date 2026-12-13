import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Body } from "@/components/Page";
import { Section } from "@/components/sections";
import { legal } from "@/content/articles";

export const generateStaticParams = () => Object.keys(legal).map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: legal[(await params).slug]?.title }; }
export default async function Legal({ params }: P) {
  const d = legal[(await params).slug];
  if (!d) notFound();
  return <Section><h1 className="h1-sm mb-8 text-center">{d.title}</h1><Body source={d.body} /></Section>;
}
