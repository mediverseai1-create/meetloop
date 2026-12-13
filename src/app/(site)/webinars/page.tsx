import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { webinars } from "@/content/library";

export const metadata: Metadata = { title: "Webinars" };
export default function Index() {
  return <Library chip="Webinars" title="Self-paced sessions" text="Work through them at your own speed." items={webinars} base="/webinars" />;
}
