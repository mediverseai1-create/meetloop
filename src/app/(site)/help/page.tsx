import type { Metadata } from "next";
import Link from "next/link";
import { Cta, Faq, Heading, Hero, Section } from "@/components/sections";
import { help } from "@/content/articles";

export const metadata: Metadata = { title: "Help documentation" };
export default function Help() {
  return (<><Hero chip="Help" title="How can we help?" text="Task-based instructions for every part of the product."><Link href="/contact" className="btn-ghost">Contact support</Link></Hero>
    <Section><Faq items={help} /></Section>
    <Section tone="mist"><Heading title="Still stuck?" text="Send us a message with the page you were on and what you expected." /><p className="mt-6 text-center"><Link href="/contact" className="btn">Contact us</Link></p></Section><Cta /></>);
}
