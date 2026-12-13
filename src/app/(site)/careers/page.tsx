import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { Cards, Heading, Hero, Section } from "@/components/sections";

export const metadata: Metadata = { title: "Careers" };
export default function Careers() {
  return (<>
    <Hero chip="Careers" title="Help teams get their afternoons back" text="There are no open roles listed at the moment. You are welcome to introduce yourself."><span /></Hero>
    <Section><Heading title="How we like to work" /><div className="mt-10"><Cards items={[{ title: "Writing first", text: "Decisions are written down and easy to find." }, { title: "Small and clear", text: "Ship the simplest version that helps someone." }, { title: "Close to users", text: "Everyone reads support messages." }]} /></div></Section>
    <Section tone="mist"><div className="card mx-auto max-w-xl"><h2 className="mb-4 font-head text-2xl">Introduce yourself</h2><LeadForm kind="careers" cta="Send" message="What would you like to work on?" /></div></Section>
  </>);
}
