import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { playbooks } from "@/content/library";

export const metadata: Metadata = { title: "Playbooks" };
export default function Index() {
  return <Library chip="Playbooks" title="Routines you can run this week" text="Step-by-step guides for sales, success, agencies and marketing." items={playbooks} base="/playbooks" />;
}
