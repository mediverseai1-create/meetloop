import Link from "next/link";
import { Panel } from "./server";

export const ProGate = ({ what }: { what: string }) => (
  <Panel><p className="font-head text-lg font-semibold">{what} is a Pro feature.</p><p className="mt-1 text-muted">Upgrade to keep using it. Your existing data is kept.</p><Link className="btn-navy mt-4" href="/app/billing">See plans</Link></Panel>
);
