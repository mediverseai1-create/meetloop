import { NextResponse, type NextRequest } from "next/server";
import { configured, supabaseServer } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const next = req.nextUrl.searchParams.get("next") ?? "/app";
  const safe = /^\/(app|reset-password)([/?][\w\-/=&]*)?$/.test(next) ? next : "/app";
  if (code && configured()) {
    const { error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safe, base));
  }
  return NextResponse.redirect(new URL("/login?error=link", base));
}
