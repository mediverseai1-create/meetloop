import { NextResponse } from "next/server";
import { planForAmount, verifyStripe } from "@/lib/logic";
import { supabaseAdmin } from "@/lib/supabase";

// The only place a paid plan is granted. Redirects back from checkout are never trusted.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  const payload = await req.text();
  if (!verifyStripe(payload, req.headers.get("stripe-signature") ?? "", secret)) return NextResponse.json({ error: "Bad signature" }, { status: 400 });

  const event = JSON.parse(payload);
  const db = supabaseAdmin();
  const seen = await db.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen.data) return NextResponse.json({ received: true });
  const o = event.data.object;

  let error: { message: string } | null = null;
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const plan = planForAmount(o.amount_subtotal);
    const orgId: string = o.client_reference_id ?? "";
    if (plan && /^[0-9a-f-]{36}$/.test(orgId) && o.payment_status !== "unpaid") {
      ({ error } = await db.from("subscriptions").upsert({ org_id: orgId, plan, status: "active", stripe_customer_id: o.customer, stripe_subscription_id: o.subscription, updated_at: new Date().toISOString() }));
    } else console.warn("Unmatched Stripe checkout", event.id);
  } else if (event.type === "customer.subscription.deleted") {
    ({ error } = await db.from("subscriptions").update({ plan: "free", status: "active", stripe_subscription_id: null }).eq("stripe_subscription_id", o.id));
  } else if (event.type === "invoice.payment_failed" && o.subscription) {
    ({ error } = await db.from("subscriptions").update({ status: "past_due" }).eq("stripe_subscription_id", o.subscription));
  } else if (event.type === "invoice.paid" && o.subscription) {
    ({ error } = await db.from("subscriptions").update({ status: "active" }).eq("stripe_subscription_id", o.subscription));
  }
  if (error) { console.error("Stripe webhook", error.message); return NextResponse.json({ error: "retry" }, { status: 500 }); }
  await db.from("stripe_events").insert({ id: event.id });
  return NextResponse.json({ received: true });
}
