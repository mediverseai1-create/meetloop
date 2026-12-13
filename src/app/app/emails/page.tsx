import Link from "next/link";
import { Docs, Empty, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function Emails() {
  const s = await getSession();
  const { data } = await s.db.from("outputs").select("*").eq("kind", "email").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <Title title="Follow-up emails" sub="Drafts are created from a call. Nothing is sent for you."><Link className="btn-outline !h-10" href="/app/calls">Choose a call</Link></Title>
      {data?.length ? <Docs docs={data} /> : <Empty>No drafts yet. Open a processed call and choose “Draft follow-up”.</Empty>}
    </>
  );
}
