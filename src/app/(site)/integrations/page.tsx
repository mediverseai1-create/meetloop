import type { Metadata } from "next";
import Link from "next/link";
import { Cta, Hero, Section } from "@/components/sections";
import { allIntegrations, categories } from "@/content/integrations";

export const metadata: Metadata = { title: "Integrations" };
export default async function Integrations({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const list = allIntegrations.filter((i) => !category || i.category.slug === category);
  return (<>
    <Hero chip="Integrations" title="MeetLoop works with the tools you already use." text="Each card says exactly how the connection works: file upload, calendar file, CSV, webhook or API."><span /></Hero>
    <Section><div className="grid gap-8 lg:grid-cols-[1fr_240px]">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((i) => <Link key={i.slug} href={`/integrations/${i.slug}`} className="card transition hover:-translate-y-1 hover:shadow-lg"><p className="text-xs uppercase tracking-wider text-soft">{i.category.name}</p><p className="my-6 text-center font-head text-2xl font-bold">{i.name}</p><p className="text-sm text-muted">{i.how}</p></Link>)}</div>
      <aside className="order-first lg:order-none"><h2 className="font-head text-xl">Categories</h2><div className="mt-3 divide-y divide-line">{[{ slug: "", name: "All" }, ...categories].map((c) => <Link key={c.slug} href={c.slug ? `/integrations?category=${c.slug}` : "/integrations"} className={`block py-3 ${(category ?? "") === c.slug ? "font-semibold text-brand" : ""}`}>{c.name}</Link>)}</div></aside>
    </div></Section><Cta />
  </>);
}
