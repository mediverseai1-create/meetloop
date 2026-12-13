import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RoutingForm } from "@/components/BookingForms";
import { configured, supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Get in touch", robots: { index: false } };

export default async function Route({ params }: { params: Promise<{ slug: string }> }) {
  if (!configured()) notFound();
  const { data: form } = await supabaseAdmin().from("routing_forms").select("slug,name,questions,organizations(name)").eq("slug", (await params).slug).maybeSingle();
  if (!form) notFound();
  return (
    <main className="min-h-screen bg-mist px-4 py-10">
      <div className="card mx-auto max-w-lg !p-8 shadow-xl">
        <p className="text-sm text-muted">{(form.organizations as unknown as { name: string } | null)?.name}</p>
        <h1 className="mb-6 mt-1 text-3xl">{form.name}</h1>
        <RoutingForm slug={form.slug} questions={form.questions as string[]} />
      </div>
    </main>
  );
}
