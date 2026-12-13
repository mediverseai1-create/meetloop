import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { Cards, Hero, Section } from "@/components/sections";

export const metadata: Metadata = { title: "Contact us" };
export default function Contact() {
  return (<>
    <Hero chip="Contact" title="Talk to a person" text="Questions about the product, billing or your data."><span /></Hero>
    <Section><div className="card mx-auto max-w-xl shadow-lg"><LeadForm kind="contact" cta="Send message" message="How can we help?" /></div></Section>
    <Section tone="mist"><Cards items={[{ title: "Help documentation", text: "Most how-to questions are answered here.", href: "/help" }, { title: "Schedule a demo", text: "Walk through your own workflow.", href: "/demo" }, { title: "Security", text: "How your data is handled.", href: "/security" }]} /></Section>
  </>);
}
