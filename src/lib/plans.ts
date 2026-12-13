export type PlanId = "free" | "starter" | "pro";

export type Plan = {
  id: PlanId; name: string; price: number; blurb: string; popular?: boolean; link?: string;
  credits: number; calls: number; seats: number; bookingPages: number;
  /** Coaching scorecards, trackers, forecasting, win-loss, churn, lead router and agents. */
  insights: boolean; api: boolean; features: string[];
};

export const TRIAL_DAYS = 14;

// credits and calls are per workspace per calendar month.
export const PLANS: Record<PlanId, Plan> = {
  free: { id: "free", name: "Free", price: 0, blurb: "Try the meeting assistant on your own calls.", credits: 100, calls: 10, seats: 1, bookingPages: 1, insights: false, api: false,
    features: ["10 processed calls a month", "100 AI credits a month", "Notes, tasks and email drafts", "Ask MeetLoop and briefs", "1 booking page", "1 user", "14-day trial of Pro features"] },
  starter: { id: "starter", name: "Starter", price: 47, blurb: "Unlimited booking pages and the AI Meeting Assistant for a small team.", credits: 1000, calls: 100, seats: 3, bookingPages: 100, insights: false, api: false, link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER,
    features: ["100 processed calls a month", "1,000 AI credits a month", "Audio upload and transcription", "CRM update suggestions", "Unlimited booking pages", "Slack delivery", "Up to 3 users"] },
  pro: { id: "pro", name: "Pro", price: 57, popular: true, blurb: "Conversation and revenue intelligence for customer-facing teams.", credits: 3000, calls: 400, seats: 10, bookingPages: 500, insights: true, api: true, link: process.env.NEXT_PUBLIC_STRIPE_LINK_PRO,
    features: ["400 processed calls a month", "3,000 AI credits a month", "AI call scoring and coaching", "Forecasting, win-loss and churn signals", "Lead router and agents", "API, webhooks and MCP", "Up to 10 users"] },
};
export const PLAN_LIST = Object.values(PLANS);

export const CREDIT_COST = { ask: 5, brief: 10, coaching: 10, play: 10, business_case: 15, rewrite: 2, score: 10, guidance: 3, agent: 10 } as const;
export type CreditKind = keyof typeof CREDIT_COST;
