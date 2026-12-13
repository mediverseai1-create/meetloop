import type { Metadata } from "next";
import { Library } from "@/components/Page";
import { posts } from "@/content/articles";

export const metadata: Metadata = { title: "Blog" };
export default function Index() {
  return <Library chip="Blog" title="Notes on meetings, selling and follow-through" text="Short, practical articles from the MeetLoop team." items={posts} base="/blog" />;
}
