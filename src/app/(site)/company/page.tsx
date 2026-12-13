import type { Metadata } from "next";
import { Cards, Cta, Heading, Hero, Rows, Section } from "@/components/sections";

export const metadata: Metadata = { title: "About us" };
export default function Company() {
  return (<>
    <Hero chip="About MeetLoop" title="We think a good conversation should not create an evening of admin" text="MeetLoop connects what happens before, during and after a meeting, so people can stay with the customer." />
    <Section><Rows rows={[{ chip: "Problem", title: "The work around the call keeps growing", text: "Booking, note-taking, record updates, follow-up, coaching and forecasting each arrived with its own tool.", visual: "calendar" }, { chip: "Approach", title: "One record, many jobs", text: "When notes, deals and bookings share a workspace, each job can reuse what the others already know.", visual: "pipeline" }]} /></Section>
    <Section tone="mist"><Heading title="What we hold ourselves to" /><div className="mt-10"><Cards cols={4} items={[{ title: "Say what is true", text: "No invented customers, ratings or certifications." }, { title: "People decide", text: "The product proposes; you approve." }, { title: "Calculate, don’t guess", text: "Figures come from code, not a model." }, { title: "Keep it portable", text: "Your data can leave whenever you do." }]} /></div></Section>
    <Cta />
  </>);
}
