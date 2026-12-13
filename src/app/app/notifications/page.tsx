import Link from "next/link";
import { markNotificationsRead } from "@/app/actions/app";
import { Submit } from "@/components/app/ui";
import { Empty, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Notifications() {
  const s = await getSession();
  const { data } = await s.db.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
  return (
    <>
      <Title title="Notifications"><form action={markNotificationsRead}><Submit className="btn-outline !h-10">Mark all read</Submit></form></Title>
      {data?.length ? <ul className="divide-y divide-line border border-line bg-white">{data.map((n) => <li key={n.id} className="p-3"><Link href={n.href} className={n.read ? "text-muted" : "font-semibold"}>{n.message}</Link><p className="text-xs text-muted">{n.created_at.slice(0, 16).replace("T", " ")} UTC</p></li>)}</ul> : <Empty>Nothing yet.</Empty>}
    </>
  );
}
