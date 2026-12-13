"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { menus, type NavColumn } from "@/content/nav";
import { TONE } from "@/content/product";
import { Logo } from "./Logo";
import { Arrow } from "./Arrow";

function Column({ c }: { c: NavColumn }) {
  const t = c.color ? TONE[c.color] : null;
  return (
    <div>
      <p className={`mb-3 flex items-center gap-2.5 px-2 font-head text-sm font-semibold ${t?.text ?? "text-muted"}`}>
        {t && <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${t.bg} text-white`}>◎</span>}{c.title}
      </p>
      <ul className="space-y-0.5">
        {c.links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="block rounded-lg border border-transparent px-2 py-1.5 hover:border-line hover:bg-white hover:shadow-sm">
              <span className="block font-head text-sm font-medium">{l.label}</span>
              {l.note && <span className="block text-xs leading-[1.45] text-muted">{l.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [bar, setBar] = useState(true);
  const path = usePathname();
  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMobile(false); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const current = menus.find((m) => m.name === open);
  return (
    <>
      {bar && (
        <div className="relative bg-[#1e2a36] px-10 py-2.5 text-center text-sm text-white">
          📣 New: Revenue forecasting with deal risk flags in one view
          <Link href="/revenue-intelligence/sales-forecasting" className="ml-3 inline-block rounded-full bg-brand px-4 py-0.5 font-head text-xs font-semibold">Explore</Link>
          <button onClick={() => setBar(false)} aria-label="Dismiss announcement" className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-lg">✕</button>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white shadow-[0_2px_12px_rgba(14,16,23,.05)]" onMouseLeave={() => setOpen(null)}>
        <div className="mx-auto flex h-[68px] max-w-[1312px] items-center justify-between px-5 lg:h-[76px] lg:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="MeetLoop home"><Logo /></Link>
            <nav className="hidden items-center lg:flex" aria-label="Main">
              {menus.map((m) => (
                <button key={m.name} aria-expanded={open === m.name} onMouseEnter={() => setOpen(m.name)} onClick={() => setOpen(open === m.name ? null : m.name)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-head text-[15px] font-medium ${open === m.name ? "bg-mist" : ""}`}>
                  {m.name}
                  {m.badge && <span className="rounded-full bg-[#fdeeeb] px-2 py-0.5 text-[10px] font-semibold text-brand">{m.badge}</span>}
                  <span className={`text-[9px] transition-transform ${open === m.name ? "rotate-180" : ""}`}>▼</span>
                </button>
              ))}
              <Link href="/pricing" className="px-3 py-2 font-head text-[15px] font-medium hover:text-brand">Pricing</Link>
              <Link href="/agentic-platform/agent-builder" className="px-3 py-2 font-head text-[15px] font-medium hover:text-brand">Agents</Link>
            </nav>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/login" className="mr-1 font-head text-[15px] font-medium hover:text-brand lg:mr-3">Login</Link>
            <Link href="/demo" className="btn btn-arrow btn-sm !hidden !pl-5 xl:!inline-flex">Schedule a demo<Arrow /></Link>
            <Link href="/signup" className="btn-ghost btn-sm !hidden !px-4 lg:!inline-flex">Sign up for free</Link>
            <button className="grid size-11 cursor-pointer place-items-center rounded-full bg-[#f1f2f4] text-xl lg:hidden" onClick={() => setMobile(!mobile)} aria-label="Menu" aria-expanded={mobile}>{mobile ? "✕" : "☰"}</button>
          </div>
        </div>
        {current && (
          <div className="absolute inset-x-0 top-full hidden px-4 lg:block">
            <div className="mx-auto grid max-h-[75vh] max-w-[1140px] gap-4 overflow-y-auto rounded-2xl border border-line bg-mist p-6 shadow-2xl"
              style={{ gridTemplateColumns: `repeat(${current.columns.length}, minmax(0,1fr))` }}>
              {current.columns.map((c) => <Column key={c.title} c={c} />)}
            </div>
          </div>
        )}
        {mobile && (
          <nav className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-line px-5 pb-6 lg:hidden" aria-label="Mobile">
            {menus.map((m) => (
              <details key={m.name} className="border-b border-line py-3">
                <summary className="cursor-pointer font-head font-semibold">{m.name}</summary>
                <div className="mt-4 space-y-6">{m.columns.map((c) => <Column key={c.title} c={c} />)}</div>
              </details>
            ))}
            <Link href="/pricing" className="block border-b border-line py-3 font-head font-semibold">Pricing</Link>
            <Link href="/agentic-platform/agent-builder" className="block border-b border-line py-3 font-head font-semibold">Agents</Link>
            <div className="mt-5 grid gap-3"><Link href="/demo" className="btn">Schedule a demo</Link><Link href="/signup" className="btn-ghost">Sign up for free</Link></div>
          </nav>
        )}
      </header>
    </>
  );
}
