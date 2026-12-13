"use server";
// Public, unauthenticated actions. Every value is validated and the service role is used only for these writes.
import { redirect } from "next/navigation";
import { z } from "zod";
import { matchRoute, openSlots, type Rule } from "@/lib/logic";
import { configured, supabaseAdmin } from "@/lib/supabase";

export type PublicState = { error?: string; booked?: { id: string; starts_at: string; key: string } } | null;
const person = z.object({ name: z.string().trim().min(1).max(120), email: z.string().trim().toLowerCase().email().max(200) });

export async function book(_: PublicState, f: FormData): Promise<PublicState> {
  if (!configured()) return { error: "Booking is not available yet." };
  if (f.get("website")) return { error: "Please try again." };
  const p = person.safeParse(Object.fromEntries(f));
  const slot = String(f.get("slot") ?? ""), slug = String(f.get("slug") ?? "");
  if (!p.success || !slot) return { error: "Choose a time and fill in your name and email." };
  try {
    const db = supabaseAdmin();
    const { data: page } = await db.from("booking_pages").select("*").eq("slug", slug).eq("active", true).single();
    if (!page) return { error: "This page is no longer available." };
    const { count } = await db.from("bookings").select("id", { count: "exact", head: true }).eq("org_id", page.org_id).eq("email", p.data.email).eq("status", "booked").gt("starts_at", new Date().toISOString());
    if ((count ?? 0) >= 3) return { error: "You already have several upcoming meetings booked." };
    const { data: busy } = await db.from("bookings").select("host_id,starts_at,ends_at").in("host_id", page.host_ids).eq("status", "booked").gte("ends_at", new Date().toISOString());
    if (!openSlots(page, busy ?? []).includes(slot)) return { error: "That time has just been taken. Pick another." };
    const { data: id, error } = await db.rpc("book_slot", { p: page.id, s: slot, n: p.data.name, e: p.data.email, note: String(f.get("notes") ?? "").slice(0, 1000) });
    if (error) throw error;
    if (!id) return { error: "That time has just been taken. Pick another." };
    return { booked: { id, starts_at: slot, key: id } };
  } catch (e) {
    console.error("book", e);
    return { error: "We could not book that time. Please try again." };
  }
}

export async function route(_: PublicState, f: FormData): Promise<PublicState> {
  if (!configured()) return { error: "This form is not available yet." };
  if (f.get("website")) return { error: "Please try again." };
  const p = person.safeParse(Object.fromEntries(f));
  if (!p.success) return { error: "Fill in your name and email." };
  let target: string | null = null;
  try {
    const db = supabaseAdmin();
    const { data: form } = await db.from("routing_forms").select("*").eq("slug", String(f.get("slug") ?? "")).single();
    if (!form) return { error: "This form is no longer available." };
    const answers = Object.fromEntries((form.questions as string[]).map((q, i) => [q, String(f.get(`q${i}`) ?? "").slice(0, 500)]));
    const { data: fallback } = form.fallback_page_id ? await db.from("booking_pages").select("slug").eq("id", form.fallback_page_id).single() : { data: null };
    target = matchRoute(form.rules as Rule[], answers, fallback?.slug ?? null);
    const since = new Date(Date.now() - 3600000).toISOString();
    const { count } = await db.from("routing_submissions").select("id", { count: "exact", head: true }).eq("form_id", form.id).eq("email", p.data.email).gte("created_at", since);
    if ((count ?? 0) < 5) await db.from("routing_submissions").insert({ org_id: form.org_id, form_id: form.id, ...p.data, answers, page_slug: target });
  } catch (e) {
    console.error("route", e);
    return { error: "We could not send your answers. Please try again." };
  }
  if (target) redirect(`/book/${target}?name=${encodeURIComponent(p.data.name)}`);
  return { error: "Thanks. Your answers were received and someone will reply by email." };
}
