import Link from "next/link";
import React from "react";
import { remove, toggleTask, createDoc } from "@/app/actions/app";
import { ActionForm, CopyButtons, Submit } from "./ui";
import type { DocKind } from "@/lib/core";

export function Title({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="serif text-[32px] leading-10">{title}</h1>{sub && <p className="text-muted">{sub}</p>}</div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
export const Panel = ({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) => (
  <section className={`card ${className}`}>{title && <h2 className="mb-4 !font-sans text-sm !font-semibold">{title}</h2>}{children}</section>
);
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="border border-dashed border-line bg-white p-6 text-center text-muted">{children}</p>;

export function money(n: number | string, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(n));
}

export function Delete({ table, id, back, label = "Delete" }: { table: string; id: string; back?: string; label?: string }) {
  return (
    <form action={remove}>
      <input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={back ?? ""} />
      <Submit className="cursor-pointer text-xs text-muted hover:text-[#b42318]">{label}</Submit>
    </form>
  );
}

export function Field({ label, name, type = "text", ...rest }: { label: string; name: string; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block"><span className="label">{label}</span><input className="field" name={name} type={type} {...rest} /></label>;
}
export function Select({ label, name, options, value, blank }: { label: string; name: string; options: { id: string; name: string }[]; value?: string | null; blank?: string }) {
  return (
    <label className="block min-w-0"><span className="label">{label}</span>
      <select className="field" name={name} defaultValue={value ?? ""}>
        {blank !== undefined && <option value="">{blank}</option>}
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  );
}

export function TaskList({ tasks }: { tasks: { id: string; title: string; owner: string; due_date: string | null; done: boolean; deals?: { name: string } | null; deal_id?: string | null }[] }) {
  const today = new Date().toISOString().slice(0, 10);
  if (!tasks.length) return <p className="text-muted">No tasks here.</p>;
  return (
    <ul className="divide-y divide-line">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-start gap-3 py-2.5">
          <form action={toggleTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="done" value={String(t.done)} />
            <button aria-label={t.done ? "Mark not done" : "Mark done"} className={`mt-0.5 grid h-5 w-5 cursor-pointer place-items-center border text-xs ${t.done ? "border-blue bg-blue text-white" : "border-line bg-white"}`}>{t.done ? "✓" : ""}</button>
          </form>
          <div className="min-w-0 flex-1">
            <p className={t.done ? "text-muted line-through" : ""}>{t.title}</p>
            <p className="text-xs text-muted">
              {t.owner === "buyer" ? "Buyer" : "Us"}
              {t.due_date && <span className={!t.done && t.due_date < today ? "text-[#b42318]" : ""}> · due {t.due_date}</span>}
              {t.deals && <> · <Link className="text-blue" href={`/app/deals/${t.deal_id}`}>{t.deals.name}</Link></>}
            </p>
          </div>
          <Delete table="tasks" id={t.id} />
        </li>
      ))}
    </ul>
  );
}

export function Docs({ docs, empty = "Nothing generated yet." }: { docs: { id: string; kind: string; title: string; body: string; created_at: string }[]; empty?: string }) {
  if (!docs.length) return <p className="text-muted">{empty}</p>;
  return (
    <div className="space-y-3">
      {docs.map((d, i) => (
        <details key={d.id} open={i === 0} className="border border-line bg-white p-4">
          <summary className="cursor-pointer font-semibold">{d.title} <span className="font-normal text-muted">· {d.created_at.slice(0, 10)}</span></summary>
          <p className="mt-3 whitespace-pre-wrap leading-6">{d.body}</p>
          <div className="mt-3 flex items-center justify-between gap-3"><CopyButtons text={d.body} email={d.kind === "email"} /><Delete table="outputs" id={d.id} /></div>
        </details>
      ))}
    </div>
  );
}

export function Generate({ kind, options, field, label, cta }: { kind: DocKind; options: { id: string; name: string }[]; field: "deal_id" | "call_id"; label: string; cta: string }) {
  if (!options.length) return <Empty>{field === "deal_id" ? <>Create a <Link className="text-blue" href="/app/deals">deal</Link> first.</> : <>Add a <Link className="text-blue" href="/app/calls/new">call</Link> first.</>}</Empty>;
  return (
    <ActionForm action={createDoc} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="kind" value={kind} />
      <div className="min-w-56 flex-1"><Select label={label} name={field} options={options} /></div>
      <div className="min-w-56 flex-[2]"><Field label="Extra instructions (optional)" name="instructions" maxLength={1000} /></div>
      <Submit>{cta}</Submit>
    </ActionForm>
  );
}
