// Article body, article grid and resource index used by the Learn pages.
import Link from "next/link";
import React from "react";
import type { Doc } from "@/content/library";
import { Cta, Hero, Section } from "./sections";

export function Body({ source }: { source: string }) {
  return (
    <div className="prose-a mx-auto max-w-2xl">
      {source.split(/\n\s*\n/).flatMap((block, i) => {
        const out: React.ReactNode[] = [];
        let bullets: string[] = [];
        const flush = (k: string) => { if (bullets.length) { out.push(<ul key={k}>{bullets.map((b) => <li key={b}>{b}</li>)}</ul>); bullets = []; } };
        block.split("\n").forEach((l, j) => {
          if (l.startsWith("- ")) bullets.push(l.slice(2));
          else { flush(`${i}-u${j}`); out.push(l.startsWith("## ") ? <h2 key={`${i}-${j}`}>{l.slice(3)}</h2> : <p key={`${i}-${j}`}>{l}</p>); }
        });
        flush(`${i}-end`);
        return out;
      })}
    </div>
  );
}

export function Library({ chip, title, text, items, base }: { chip: string; title: string; text: string; items: Doc[]; base: string }) {
  const bg = ["bg-ink", "bg-[#2a1f4d]", "bg-[#0d3b2e]", "bg-[#4a1c14]"];
  return (
    <>
      <Hero chip={chip} title={title} text={text}><span /></Hero>
      <Section>
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((a, i) => (
            <Link key={a.slug} href={`${base}/${a.slug}`} className="card overflow-hidden !p-0 transition hover:-translate-y-1 hover:shadow-lg">
              <div className={`dot-grid grid h-40 place-items-center ${bg[i % 4]}`}><span className="px-6 text-center font-head text-2xl font-semibold text-white">{a.tag}</span></div>
              <div className="p-6"><h2 className="font-head text-xl">{a.title}</h2><p className="mt-2 text-muted">{a.summary}</p><span className="mt-4 inline-block font-semibold text-brand">Read →</span></div>
            </Link>
          ))}
        </div>
      </Section>
      <Cta />
    </>
  );
}

export function DocPage({ doc, base, label }: { doc: Doc; base: string; label: string }) {
  return (
    <>
      <Hero chip={doc.tag} title={doc.title} text={doc.summary}><span /></Hero>
      <Section><Body source={doc.body} /><p className="mt-10 text-center"><Link href={base} className="font-semibold text-brand">← {label}</Link></p></Section>
      <Cta />
    </>
  );
}
