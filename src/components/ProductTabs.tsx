"use client";
import { useEffect, useState } from "react";
import { Visual, type VisualKind } from "./visuals";

/** Four product tabs above one large screen, auto-advancing until the visitor clicks. */
export function HeroTabs({ tabs }: { tabs: { name: string; line: string; color: string; visual: VisualKind }[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % tabs.length), 5000);
    return () => clearInterval(t);
  }, [auto, tabs.length]);
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex gap-2 overflow-x-auto pb-2 lg:justify-center" role="tablist">
        {tabs.map((t, n) => (
          <button key={t.name} role="tab" aria-selected={n === i} onClick={() => { setI(n); setAuto(false); }}
            className="shrink-0 cursor-pointer border-b-[3px] px-4 py-3 font-head text-sm font-semibold"
            style={{ borderColor: n === i ? t.color : "transparent", color: n === i ? t.color : "#535966" }}>{t.name}</button>
        ))}
      </div>
      <p className="my-4 text-center text-muted">{tabs[i].line}</p>
      <div key={i} className="rise rounded-3xl p-3 lg:p-8" style={{ background: tabs[i].color + "1f" }}><div className="mx-auto max-w-2xl"><Visual kind={tabs[i].visual} /></div></div>
    </div>
  );
}

/** Vertical feature list on the left, coloured screen panel on the right. */
export function FeatureTabs({ items, text, panel }: { items: [string, string, VisualKind][]; text: string; panel: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="grid gap-8 lg:grid-cols-[5fr_7fr]">
      <ul>
        {items.map(([name], n) => (
          <li key={name}>
            <button onClick={() => setI(n)} aria-pressed={n === i} className={`flex w-full cursor-pointer items-center justify-between border-b py-4 text-left font-head text-lg font-semibold lg:text-xl ${n === i ? `${text} border-current` : "border-line text-[#a5a9b4] hover:text-ink"}`}>
              {name}{n === i && <span aria-hidden="true">→</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className={`min-w-0 rounded-3xl p-4 lg:p-8 ${panel}`}>
        <p className="mb-4 font-head font-semibold">{items[i][1]}</p>
        <div key={i} className="rise"><Visual kind={items[i][2]} /></div>
      </div>
    </div>
  );
}
