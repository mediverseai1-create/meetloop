import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocPage } from "@/components/Page";
import { podcast } from "@/content/library";

export const generateStaticParams = () => podcast.map((a) => ({ slug: a.slug }));
type P = { params: Promise<{ slug: string }> };
const find = async ({ params }: P) => { const { slug } = await params; return podcast.find((a) => a.slug === slug); };
export async function generateMetadata(p: P): Promise<Metadata> { const a = await find(p); return a ? { title: a.title, description: a.summary } : {}; }
export default async function Page(p: P) {
  const a = await find(p);
  if (!a) notFound();
  return <DocPage doc={a} base="/podcast" label="All podcast" />;
}
