// Blog posts, walkthroughs, legal pages and glossary. Body format: "## " heading, "- " bullet, blank line separated.
export type Article = { slug: string; title: string; tag: string; summary: string; body: string };

export const posts: Article[] = [
  { slug: "follow-up-within-the-hour", tag: "Follow-up", title: "What belongs in a follow-up sent within the hour", summary: "Four parts, in order, and what to leave out.", body: `A follow-up has one job: make the next step easy. Speed helps, but only if the note is specific.

## Open with their problem
Start with the thing they said was costing them time or money, in their words. It shows you listened and frames everything after it.

## List the commitments
- What you will send, and when
- What they agreed to do
- The next meeting, with a date

## Answer the open question
If something could not be answered on the call, answer it or say when you will.

## Cut the rest
Skip the company history and the feature list. A short message gets read on a phone, between meetings.` },
  { slug: "single-threaded-deals", tag: "Pipeline", title: "Spotting a single-threaded deal early", summary: "One friendly contact is not a buying group.", body: `A deal with one contact depends on one calendar, one opinion and one job staying the same.

## Signs to watch
- Every meeting has the same single attendee
- You have never heard from whoever controls the budget
- Your contact speaks for colleagues you have not met

## How to widen it
Ask for help rather than permission. “Who will have to live with this day to day?” usually produces a name. Offer something that person would want, such as a short session on rollout.` },
  { slug: "crm-hygiene-is-a-design-problem", tag: "RevOps", title: "Record hygiene is a design problem", summary: "Reminders do not fix a process that asks for typing after every call.", body: `Teams try reminders, dashboards of shame and required fields. The data improves for a fortnight.

## Why it slips
The work happens at the worst moment, after a call and before the next one, and the person doing it gets little back.

## Change the job
Capture values from the conversation and ask the rep to confirm. Reviewing four suggestions is a different task from remembering and typing them.

## Keep evidence
Store the sentence behind each value. When a number is challenged, you can check it.` },
  { slug: "discovery-questions-that-earn-answers", tag: "Coaching", title: "Discovery questions that earn real answers", summary: "Ask about events, not opinions.", body: `“What are your pain points?” invites a shrug.

## Ask about a recent time
“Tell me about the last month-end.” Stories carry numbers, people and consequences.

## Follow the cost
- What happens when that goes wrong?
- Who notices first?
- What have you tried?

## Leave silence
The useful detail often arrives after the pause.` },
  { slug: "ai-in-sales-without-the-fiction", tag: "AI", title: "Using AI in sales without inventing facts", summary: "Keep arithmetic in code and claims tied to sources.", body: `Language models write fluently, which makes their mistakes easy to miss.

## Three rules
- Totals, win rates and dates are calculated from records, never generated
- Claims about a buyer point to a call
- Changes to data wait for a person

## Accept unknown
A blank field is honest. A plausible guess is worse than nothing, because someone will forecast on it.` },
];

export const glossary: [string, string][] = [
  ["Account", "A company you sell to, with its contacts and deals."], ["Account executive", "The seller who owns an opportunity through to signature."], ["ARR", "Annual recurring revenue."],
  ["BANT", "Budget, authority, need and timeline: a simple qualification check."], ["Battlecard", "Short notes on how to handle a competitor."], ["Buying committee", "The people who influence or approve a purchase."],
  ["CAC", "Customer acquisition cost: sales and marketing spend per new customer."], ["Champion", "Someone inside the buyer who argues for you."], ["Churn", "Customers or revenue lost in a period."], ["Close date", "The date a deal is expected to be decided."],
  ["CRM", "Software that stores customer and deal records."], ["Decision criteria", "What the buyer will judge options against."], ["Decision process", "The steps and people between interest and signature."], ["Discovery", "Early conversations to understand the problem."],
  ["Economic buyer", "The person who controls the money."], ["Forecast", "An estimate of revenue expected in a period."], ["Gatekeeper", "Someone who controls access to a decision maker."], ["ICP", "Ideal customer profile: who benefits most from what you sell."],
  ["Inbound lead", "A prospect who contacted you."], ["Lead", "A possible customer not yet qualified."], ["MEDDPICC", "Metrics, economic buyer, decision criteria, decision process, paper process, identified pain, champion, competition."],
  ["MRR", "Monthly recurring revenue."], ["Multithreading", "Building relationships with several people at one account."], ["Mutual action plan", "A shared list of steps and dates to reach a decision."], ["Next step", "The agreed action that moves a deal on."],
  ["Objection", "A concern that could stop the purchase."], ["Outbound", "Outreach you initiate."], ["Pain point", "A problem costing the buyer time, money or risk."], ["Paper process", "Legal, security and procurement steps."], ["Pipeline", "All open opportunities."],
  ["Pipeline coverage", "Open pipeline divided by quota."], ["Qualification", "Judging whether a deal is worth pursuing."], ["Quota", "The sales target for a period."], ["RevOps", "Revenue operations: the systems and process behind selling."],
  ["SDR", "Sales development representative, who opens conversations."], ["Single-threaded", "A deal with only one engaged contact."], ["Stage", "Where a deal sits in the process."], ["Win rate", "Won deals divided by all closed deals."],
];

export const help: [string, string][] = [
  ["Add your first call", "Go to Calls, then Add a call. Paste text or upload .txt, .vtt, .srt or audio under 14 MB. Pick a deal."],
  ["Approve record updates", "Open the call. Under suggested updates, approve or reject each one."],
  ["Write a follow-up", "On a processed call, choose Draft follow-up. Edit, copy or open it in your mail app."],
  ["Publish a booking page", "Go to Scheduler, create a page with your days and hours, then share its link."],
  ["Set up lead routing", "Go to Lead router, create a form, add rules that point to booking pages and share the form link."],
  ["Score a call", "Create a scorecard under Coaching, open a processed call and choose Score."],
  ["Read the forecast", "Open Forecast for commit, best case and weighted pipeline by month."],
  ["Import your deals", "Go to Deals, then Import CSV with columns name, account, stage, amount, close_date."],
  ["Invite a teammate", "Settings, then Team. They create an account with the invited email address."],
  ["Connect Slack", "Create a Slack incoming webhook and paste it in Integrations."],
  ["Use the API or MCP", "Create a key in Integrations and send it as a Bearer token."],
];

export const legal: Record<string, { title: string; body: string }> = {
  privacy: { title: "Privacy Policy", body: `This template describes how MeetLoop handles data. Have it reviewed by a lawyer and add your company details before launch.

## Data we collect
- Account details: name, email address and password (stored hashed by our authentication provider)
- Workspace content: transcripts, audio you upload, deals, contacts, tasks and generated text
- Usage records: credits and calls used

## How it is used
To provide the service, enforce plan limits and support you. We do not sell personal data.

## Processors
Supabase (database and authentication), Google Gemini (AI processing), Stripe (payments) and our hosting provider.

## Your responsibilities
You must have the right to record and upload conversations, including any consent required from participants.

## Your rights
You may request access, correction, export or deletion through the contact page.

## Cookies
We use only the cookies needed to keep you signed in. There is no advertising tracking.` },
  terms: { title: "Terms of Service", body: `These are template terms. Have them reviewed before launch.

## The service
MeetLoop provides software that processes sales conversations you supply.

## Your account
Keep your credentials and API keys secret. You are responsible for activity in your workspace.

## Acceptable use
Do not upload material you have no right to process, attempt to reach other workspaces or disrupt the service.

## AI output
Generated text can be wrong. Check it before you send it or rely on it.

## Your content
You own what you upload. You give us permission to process it to run the service.

## Liability
The service is provided as is, to the extent the law allows.

## Ending
You may stop at any time. We may suspend accounts that break these terms.` },
  msa: { title: "Master Subscription Agreement", body: `Template agreement for workspace subscriptions. Have it reviewed before launch.

## Subscription
Plans are billed monthly in advance and renew until cancelled.

## Fees
Fees are shown on the pricing page. Taxes may apply.

## Limits
Each plan has monthly limits for calls, credits and users.

## Data protection
Handling of personal data is described in the Privacy Policy.

## Confidentiality
Each party protects the other’s confidential information.

## Termination
Either party may end the subscription. On request, workspace data is deleted.` },
};
