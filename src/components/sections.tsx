// Shared marketing sections.
import Link from "next/link";
import React from "react";
import { categories } from "@/content/integrations";
import { Arrow } from "./Arrow";
import { Visual, type VisualKind } from "./visuals";

export const DemoButton = ({ label = "Schedule a demo", href = "/demo" }: { label?: string; href?: string }) => <Link href={href} className="btn btn-arrow">{label}<Arrow /></Link>;

export const Buttons = ({ ghost = "Start for free", demo }: { ghost?: string; demo?: string }) => (
  <div className="flex flex-wrap items-center justify-center gap-4"><DemoButton label={demo} /><Link href="/signup" className="btn-ghost">{ghost}</Link></div>
);

export function Section({ children, tone = "white", className = "" }: { children: React.ReactNode; tone?: "white" | "mist" | "ink"; className?: string }) {
  const bg = { white: "bg-white", mist: "bg-mist", ink: "bg-ink text-white" }[tone];
  return <section className={`${bg} py-16 lg:py-24 ${className}`}><div className="wrap">{children}</div></section>;
}

export function Heading({ chip, title, text, dark }: { chip?: string; title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {chip && <span className="chip mb-4">{chip}</span>}
      <h2 className="h3">{title}</h2>
      {text && <p className={`mt-4 text-lg ${dark ? "text-white/70" : "text-muted"}`}>{text}</p>}
    </div>
  );
}

/** Centred hero with warm fade, used by feature and solution pages. */
export function Hero({ chip, title, text, note, children }: { chip: string; title: string; text: string; note?: string; children?: React.ReactNode }) {
  return (
    <section className="hero-fade py-14 text-center lg:py-20">
      <div className="wrap rise">
        <span className="chip">{chip}</span>
        <h1 className="h1-sm mx-auto mt-6 max-w-4xl">{title}</h1>
        <p className="lead mx-auto mt-5 max-w-3xl">{text}</p>
        <div className="mt-8">{children ?? <Buttons />}</div>
        <p className="mt-5 text-sm text-soft">{note ?? "Free plan · No card required · Works with recordings you already have"}</p>
      </div>
    </section>
  );
}

export const Screen = ({ kind, className = "bg-ink" }: { kind: VisualKind; className?: string }) => (
  <div className="wrap"><div className={`dot-grid rounded-3xl p-5 lg:p-14 ${className}`}><div className="mx-auto max-w-2xl"><Visual kind={kind} /></div></div></div>
);

export function Rows({ rows }: { rows: { chip?: string; title: string; text: string; points?: string[]; visual: VisualKind }[] }) {
  return (
    <div className="space-y-16 lg:space-y-24">
      {rows.map((r, i) => (
        <div key={r.title} className="reveal grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className={i % 2 ? "lg:order-2" : ""}>
            {r.chip && <span className="chip">{r.chip}</span>}
            <h3 className="h4 mt-4">{r.title}</h3>
            <p className="mt-3 text-lg leading-8 text-muted">{r.text}</p>
            {r.points && <ul className="mt-5 space-y-2.5">{r.points.map((p) => <li key={p} className="flex gap-3"><span className="text-brand">✓</span>{p}</li>)}</ul>}
          </div>
          <div className="min-w-0 rounded-2xl bg-mist p-4 lg:p-8"><Visual kind={r.visual} /></div>
        </div>
      ))}
    </div>
  );
}

export function Cards({ items, cols = 3 }: { items: { title: string; text: string; href?: string }[]; cols?: 2 | 3 | 4 }) {
  const grid = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[cols];
  return (
    <div className={`grid gap-5 ${grid}`}>
      {items.map((c) => {
        const inner = (<><h3 className="font-head text-lg font-semibold">{c.title}</h3><p className="mt-2 text-muted">{c.text}</p>{c.href && <span className="mt-4 inline-block font-head text-sm font-semibold text-brand">Learn more →</span>}</>);
        return c.href ? <Link key={c.title} href={c.href} className="card transition hover:-translate-y-1 hover:shadow-lg">{inner}</Link> : <div key={c.title} className="card">{inner}</div>;
      })}
    </div>
  );
}

export function Numbered({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="grid gap-5 md:grid-cols-3">
      {steps.map(([a, b], i) => <li key={a} className="card"><span className="grid size-10 place-items-center rounded-full bg-brand font-head font-semibold text-white">{i + 1}</span><h3 className="mt-4 font-head text-xl font-semibold">{a}</h3><p className="mt-2 text-muted">{b}</p></li>)}
    </ol>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
      {items.map(([q, a]) => (
        <details key={q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-head text-lg font-semibold">{q}<span className="text-brand transition-transform group-open:rotate-45">＋</span></summary>
          <p className="mt-3 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function IntegrationBoard() {
  return (
    <Section tone="mist">
      <Heading title="Connections that do real work, not just a logo on a page." text="Bring recordings and records in, and send results to where your team already works." />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((c) => (
          <div key={c.slug} className="card !p-4">
            <p className="text-center font-head font-semibold">{c.name}</p>
            <div className="mt-4 grid gap-2">{c.items.map((i) => <Link key={i.slug} href={`/integrations/${i.slug}`} className="rounded-lg border border-line px-3 py-2.5 text-center text-sm font-semibold hover:border-brand hover:text-brand">{i.name}</Link>)}</div>
          </div>
        ))}
      </div>
      <div className="mt-10 text-center"><DemoButton label="Explore integrations" href="/integrations" /></div>
    </Section>
  );
}

export function SecurityBand() {
  return (
    <Section>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div><h2 className="h3">Your conversations are sensitive.<br />We treat them that way.</h2><p className="mt-4 text-lg text-muted">Plain statements about what the product does today. We claim no certification we have not earned.</p><Link href="/security" className="btn-ghost mt-6">Read about security</Link></div>
        <div className="grid gap-4 sm:grid-cols-2">{[["Workspace isolation", "Row-level security in the database."], ["Hashed API keys", "Shown once, revocable any time."], ["Signed webhooks", "Verify that events came from us."], ["Encrypted in transit", "HTTPS between you and the service."]].map(([a, b]) => <div key={a} className="card"><span className="text-2xl">🔒</span><p className="mt-2 font-head font-semibold">{a}</p><p className="text-sm text-muted">{b}</p></div>)}</div>
      </div>
    </Section>
  );
}

export function Cta({ lines = ["What is stopping you", "from turning every", "conversation into", "useful next steps?"] }: { lines?: string[] }) {
  return (
    <section className="hero-fade py-20 lg:py-28">
      <div className="wrap grid items-center gap-10 lg:grid-cols-2">
        <h2 className="h2">{lines.map((l, i) => <span key={l} className={`reveal block ${i > 1 ? "text-brand" : ""}`}>{l}</span>)}</h2>
        <div className="card !p-8 text-center shadow-xl">
          <p className="h4">Get started today.</p>
          <p className="mt-2 text-muted">Setting up a workspace takes about a minute.</p>
          <div className="mt-6"><Buttons ghost="Sign up for free" /></div>
          <p className="mt-5 text-sm text-soft">No credit card is required for the Free plan.</p>
        </div>
      </div>
    </section>
  );
}
