import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { caseStudies } from "@/content/library";

export const metadata: Metadata = { title: "Case studies" };
export default function Index() {
  return <Library chip="Case studies" title="How the loop closes, by example" text="Illustrative scenarios, not real customers." items={caseStudies} base="/case-studies" />;
}
