import Link from "next/link";
import { footerColumns } from "@/content/nav";
import { Logo } from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white pb-8 pt-16">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <div className="flex gap-3"><Link href="/demo" className="btn-ghost btn-sm">Schedule a demo</Link><Link href="/signup" className="btn-ghost btn-sm">Sign up for free</Link></div>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-5">
          {footerColumns.map((c) => (
            <div key={c.title}>
              <p className="font-head text-[13px] font-semibold uppercase tracking-wider">{c.title}</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {c.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="hover:text-brand">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-sm text-soft">
          <p>An all-in-one AI Meeting Assistant, Conversation and Revenue Intelligence workspace.</p>
          <p className="flex flex-wrap gap-4"><Link href="/legal/terms">Terms of Service</Link><Link href="/legal/privacy">Privacy policy</Link><Link href="/security">Security</Link></p>
        </div>
        <p className="mt-4 text-xs text-soft">© {new Date().getFullYear()} MeetLoop. Product screens on this site show sample data. Other product names belong to their owners.</p>
      </div>
    </footer>
  );
}
