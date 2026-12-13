import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForms";
import { Logo } from "@/components/Logo";
import { openSlots } from "@/lib/logic";
import { configured, supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a meeting", robots: { index: false } };

export default async function Book({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ name?: string }> }) {
  if (!configured()) notFound();
  const db = supabaseAdmin();
  const { data: page } = await db.from("booking_pages").select("*, organizations(name)").eq("slug", (await params).slug).eq("active", true).maybeSingle();
  if (!page) notFound();
  const { data: busy } = await db.from("bookings").select("host_id,starts_at,ends_at").in("host_id", page.host_ids).eq("status", "booked").gte("ends_at", new Date().toISOString());
  return (
    <main className="min-h-screen bg-mist px-4 py-10">
      <div className="card mx-auto max-w-2xl !p-8 shadow-xl">
        <p className="text-sm text-muted">{page.organizations?.name}</p>
        <h1 className="mt-1 text-3xl">{page.name}</h1>
        <p className="mt-2 text-muted">{page.duration} minutes{page.description && ` · ${page.description}`}</p>
        <div className="mt-6"><BookingForm slug={page.slug} slots={openSlots(page, busy ?? [])} name={(await searchParams).name?.slice(0, 120)} /></div>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-sm text-soft">Scheduling by <Logo /></p>
    </main>
  );
}
