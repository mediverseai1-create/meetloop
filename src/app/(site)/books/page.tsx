import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { books } from "@/content/library";

export const metadata: Metadata = { title: "Books" };
export default function Index() {
  return <Library chip="Books" title="Longer guides for your team" text="Read online, no form to fill in." items={books} base="/books" />;
}
