"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { configured, supabaseServer } from "@/lib/supabase";

export type AuthState = { error?: string; message?: string } | null;
const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const email = z.string().trim().toLowerCase().email();
const password = z.string().min(8, "Use at least 8 characters.").max(72);
const safeNext = (v: unknown) => (typeof v === "string" && /^\/app(\/[\w\-/]*)?(\?[\w=&-]*)?$/.test(v) ? v : "/app");
const notReady = { error: "Accounts are not available yet: Supabase is not configured on this server." };

export async function authenticate(_: AuthState, form: FormData): Promise<AuthState> {
  if (!configured()) return notReady;
  const mode = form.get("mode");
  const db = await supabaseServer();
  if (mode === "reset") {
    const pw = password.safeParse(form.get("password"));
    if (!pw.success) return { error: pw.error.issues[0].message };
    const { error } = await db.auth.updateUser({ password: pw.data });
    if (error) return { error: "The reset link has expired. Request a new one." };
    redirect("/app");
  }
  const em = email.safeParse(form.get("email"));
  if (!em.success) return { error: "Enter a valid email address." };
  if (mode === "forgot") {
    await db.auth.resetPasswordForEmail(em.data, { redirectTo: `${site()}/auth/callback?next=/reset-password` });
    return { message: "If that address has an account, a reset link is on its way." };
  }
  const plan = String(form.get("plan") ?? "");
  const next = ["starter", "pro"].includes(plan) ? `/app/billing?plan=${plan}` : safeNext(form.get("next"));
  if (mode === "signup") {
    const pw = password.safeParse(form.get("password"));
    if (!pw.success) return { error: pw.error.issues[0].message };
    const { data, error } = await db.auth.signUp({
      email: em.data, password: pw.data,
      options: { data: { full_name: String(form.get("name") ?? "").slice(0, 120), company: String(form.get("company") ?? "").slice(0, 120) }, emailRedirectTo: `${site()}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) return { error: error.message };
    if (!data.session) return { message: "Check your email to confirm your address, then sign in." };
    redirect(next);
  }
  const { error } = await db.auth.signInWithPassword({ email: em.data, password: String(form.get("password") ?? "") });
  if (error) return { error: error.code === "email_not_confirmed" ? "Confirm your email address first." : "Email or password is incorrect." };
  redirect(next);
}

export async function signOut() {
  if (configured()) await (await supabaseServer()).auth.signOut();
  redirect("/login");
}
