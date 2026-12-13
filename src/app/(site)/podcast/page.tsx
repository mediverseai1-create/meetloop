import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { podcast } from "@/content/library";

export const metadata: Metadata = { title: "Podcast" };
export default function Index() {
  return <Library chip="Podcast" title="Discussion guides for your team" text="Written prompts for a team conversation. Audio episodes are not available yet." items={podcast} base="/podcast" />;
}
