import type { Metadata } from "next";
import { Cards, Cta, Hero, Section } from "@/components/sections";
import { comparisons } from "@/content/compare";

export const metadata: Metadata = { title: "Software comparisons", description: "How MeetLoop compares with other tools." };
export default function Compare() {
  return (<><Hero chip="Comparisons" title="Choose the tool that fits your team" text="Plain descriptions of where each approach is stronger, including when the other one is the better buy." />
    <Section><Cards items={comparisons.map((c) => ({ title: `MeetLoop vs. ${c.name}`, text: c.them, href: `/compare/${c.slug}` }))} /></Section><Cta /></>);
}
