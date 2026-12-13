import type { Metadata } from "next";
import { Cta, Hero, Section } from "@/components/sections";
import { glossary } from "@/content/articles";

export const metadata: Metadata = { title: "Glossary" };
export default function Glossary() {
  return (<><Hero chip="Glossary" title="Sales and meeting terms in plain words" text="Short definitions, no jargon to explain the jargon."><span /></Hero>
    <Section><dl className="grid gap-4 md:grid-cols-2">{glossary.map(([t, d]) => <div key={t} className="card"><dt className="font-head text-lg font-semibold">{t}</dt><dd className="mt-1 text-muted">{d}</dd></div>)}</dl></Section><Cta /></>);
}
