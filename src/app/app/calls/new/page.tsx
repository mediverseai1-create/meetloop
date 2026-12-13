import { createCall } from "@/app/actions/app";
import { ActionForm, Submit } from "@/components/app/ui";
import { Field, Panel, Select, Title } from "@/components/app/server";
import { getSession } from "@/lib/session";

export default async function NewCall({ searchParams }: { searchParams: Promise<{ deal?: string }> }) {
  const s = await getSession();
  const { data: deals } = await s.db.from("deals").select("id,name").order("name");
  const audio = s.plan.id !== "free";
  return (
    <>
      <Title title="Add a call" sub="Paste a transcript or upload a file. Make sure you have permission to record and process it." />
      <Panel className="max-w-2xl">
        <ActionForm action={createCall} className="space-y-4">
          <Field label="Title" name="title" required maxLength={200} placeholder="Discovery with Northwind" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Deal (needed for record suggestions)" name="deal_id" options={deals ?? []} value={(await searchParams).deal} blank="No deal" />
            <Field label="Call date" name="call_date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
          </div>
          <label className="block"><span className="label">Transcript</span><textarea className="field font-mono text-xs" name="transcript" rows={12} placeholder={"Dana: We lose about two days at month end…\nYou: What happens when that slips?"} /></label>
          <label className="block"><span className="label">Or upload (.txt, .vtt, .srt{audio ? ", or audio up to 14 MB" : "; audio needs a paid plan"})</span>
            <input className="field" type="file" name="file" accept={audio ? ".txt,.vtt,.srt,.md,audio/*,.mp4,.webm" : ".txt,.vtt,.srt,.md"} /></label>
          <Submit>Process call</Submit>
        </ActionForm>
      </Panel>
    </>
  );
}
