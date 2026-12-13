import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
export const metadata: Metadata = { title: "Create account" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  return <AuthForm mode="signup" next={q.next} plan={q.plan} notice={q.error === "link" ? "That link is invalid or has expired." : undefined} />;
}
