"use server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";

const schema = z.object({
  kind: z.enum(["contact", "demo", "careers", "referral", "early_customer"]),
  name: z.string().trim().min(1).max(120), email: z.string().trim().email().max(200),
  company: z.string().trim().max(160).default(""), message: z.string().trim().min(1).max(3000),
});

export async function submitLead(_: unknown, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  if (form.get("website")) return { ok: true }; // honeypot
  const p = schema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Please check the fields and try again." };
  try {
    const { error } = await supabaseAdmin().from("lead_requests").insert(p.data);
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    console.error("lead form", e);
    return { error: "We could not save your message. The site may not be connected to its database yet." };
  }
}
