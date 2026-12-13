import type { VisualKind } from "@/components/visuals";
export type Solution = { slug: string; name: string; group: "role" | "size"; note: string; title: string; text: string; heading: string;
  cards: [string, string, VisualKind][]; gains: [string, string][]; faq: [string, string][] };

const s = (slug: string, name: string, group: "role" | "size", note: string, title: string, text: string, heading: string, cards: Solution["cards"], gains: Solution["gains"]): Solution => ({
  slug, name, group, note, title, text, heading, cards, gains,
  faq: [["How long does setup take?", "Create a workspace, add a deal and upload one call. You can judge the output in your first session."],
    ["Do we have to change our CRM?", "No. Keep it, and move approved updates across with CSV, the API or webhooks."],
    ["Is there a free plan?", "Yes. It includes a monthly allowance of processed calls and AI credits, with no card."]],
});

export const solutions: Solution[] = [
  s("revenue-operations", "RevOps Leaders", "role", "One clean source for pipeline data", "Fix pipeline data where it starts: in the conversation", "MeetLoop proposes field values from what buyers actually said, so reporting stops depending on memory.", "Clean inputs, consistent process, numbers you can trace",
    [["Fields captured with evidence", "Reviewers see the quote behind each proposed value.", "crm"], ["One method on every call", "Templates and scorecards apply your qualification the same way.", "scorecard"], ["Reporting from records", "Totals are calculated, never generated.", "forecast"], ["Plumbing you control", "Signed webhooks, API keys and CSV in both directions.", "routing"]],
    [["Fewer chase messages", "Reps approve instead of typing."], ["Comparable deals", "Same fields, same definitions."], ["Auditable changes", "Old value, new value, source."], ["No lock-in", "Export whenever you like."]]),
  s("sales-leaders", "Sales Leaders", "role", "See the whole pipeline", "Know which deals are real and what your team needs next", "Forecasts, risk flags, scorecards and win-loss from the same set of conversations.", "Forecast, performance and win-loss in one place",
    [["Back the forecast with evidence", "Open any committed deal and read what was said.", "forecast"], ["See what strong calls do", "Talk patterns and scorecard averages side by side.", "talk"], ["Learn why deals close or stall", "Objections and competitors counted across calls.", "trackers"], ["Return selling time", "Notes and follow-ups are prepared for the team.", "notes"]],
    [["Earlier warnings", "Silent deals surface before review day."], ["Fair coaching", "One rubric for everyone."], ["Shared truth", "Less debate about what happened."], ["Simple rollout", "Nothing to install."]]),
  s("sales-enablement-leaders", "Sales Enablement", "role", "Programmes that change behaviour", "Build training from the calls your team is already having", "Scorecards, clip collections and battlecards turn real moments into curriculum.", "Teach, measure and reinforce",
    [["Clip libraries", "Save strong openings and objection handling.", "transcript"], ["Scorecards", "Measure the behaviours you teach.", "scorecard"], ["Battlecards", "Put the approved answer in reach.", "ask"], ["Trackers", "See whether new messaging is used.", "trackers"]],
    [["Faster onboarding", "New reps study real examples."], ["Visible adoption", "Count mentions of new positioning."], ["Targeted sessions", "Train the lowest-scoring criterion."], ["Less prep", "Material collects itself."]]),
  s("customer-success-leaders", "Customer Success Leaders", "role", "Catch churn risk early", "Hear renewal risk while there is still time to act", "Account signals from silence, open promises and concerns raised in recent meetings.", "Keep the promises made in the sale",
    [["At-risk list", "Accounts ordered by transparent risk rules.", "trackers"], ["Handoff history", "Goals and commitments travel with the account.", "notes"], ["Ask about any account", "Answers linked to the meeting.", "ask"], ["Follow-through", "Owners and dates for every promise.", "pipeline"]],
    [["No repeated discovery", "Customers tell their story once."], ["Early escalation", "Flags before the renewal."], ["Cover for absence", "Anyone can pick up an account."], ["Honest signals", "You see why it is flagged."]]),
  s("account-executives", "Account Executives", "role", "Less admin, more closing", "Spend the afternoon selling, not writing it up", "Notes, follow-up and record updates are waiting when you hang up.", "From hello to follow-up without the second shift",
    [["Prep in minutes", "A brief with history, people and promises.", "notes"], ["Send while it is fresh", "A draft built from the call.", "email"], ["Approve, don’t type", "Suggested fields with evidence.", "crm"], ["Book the next step", "Your own booking link.", "calendar"]],
    [["Evenings back", "Admin shrinks to review."], ["Sharper calls", "You listen instead of typing."], ["Nothing dropped", "Tasks come from the call."], ["Quick answers", "Search your own history."]]),
  s("sales-development-leaders", "SDR Leaders", "role", "Book and route inbound fast", "Turn inbound interest into booked meetings the same minute", "Qualification forms, routing rules and round-robin booking pages.", "Faster to the calendar",
    [["Qualify on arrival", "Ask what decides the route.", "routing"], ["Instant booking", "The right page straight after the form.", "calendar"], ["Coach openings", "Score discovery against your checklist.", "scorecard"], ["Clean handoff", "Notes reach the account executive.", "notes"]],
    [["Less lag", "No inbox triage."], ["Fair rotation", "Round-robin keeps load even."], ["Better context", "Answers travel with the booking."], ["Measurable", "Every submission recorded."]]),
  s("customer-success-managers", "Customer Success Managers", "role", "Remember every account", "Walk into every check-in already up to speed", "A brief, the open promises and what the customer said last time.", "Care at scale without losing detail",
    [["Pre-meeting brief", "One page per account.", "notes"], ["Recap emails", "Clear owners and dates.", "email"], ["Expansion signals", "New needs noticed in routine calls.", "trackers"], ["Easy rescheduling", "Share a booking link.", "calendar"]],
    [["Confident check-ins", "No scrambling."], ["Reliable follow-up", "Tasks with dates."], ["Fewer surprises", "Concerns are tracked."], ["Simple habit", "Upload and go."]]),
  s("marketing-managers", "Marketers", "role", "Voice of the customer, on tap", "Write campaigns in the words your buyers use", "Search pains, goals and competitor mentions across real conversations.", "Research that updates itself",
    [["Buyer language", "Collect exact phrases.", "transcript"], ["Theme counts", "Which pains come up most.", "talk"], ["Competitor watch", "Track mentions over time.", "trackers"], ["Ask the corpus", "Questions across every call.", "ask"]],
    [["Sharper copy", "Borrow real wording."], ["Better briefs", "Evidence over opinion."], ["Closer to sales", "Shared source."], ["Quick research", "Minutes, not interview rounds."]]),
  s("enterprise", "Enterprise", "size", "Isolation, roles and API access", "Bring conversation data to a larger team with control", "Workspace isolation in the database, roles, revocable keys and signed webhooks.", "Built to be inspected",
    [["Data isolation", "Row-level security on every table.", "crm"], ["Roles", "Owners, admins and members.", "pipeline"], ["Integrate", "API, MCP and webhooks.", "agents"], ["Consistency", "Shared templates and scorecards.", "scorecard"]],
    [["Clear boundaries", "No cross-workspace reads."], ["Controlled access", "Admins manage keys."], ["Portable data", "CSV export."], ["Talk to us", "Ask about larger volumes."]]),
  s("mid-market", "Mid-Market", "size", "Standardise coaching and forecasting", "One rhythm for coaching and forecasting across teams", "Shared scorecards, one definition of stages and a forecast everyone reads the same way.", "Consistency without heavy tooling",
    [["Shared rubric", "Compare teams fairly.", "scorecard"], ["One pipeline", "Common stages.", "pipeline"], ["Monthly view", "Commit and best case.", "forecast"], ["Plays", "Spread what works.", "agents"]],
    [["Less variation", "Same process."], ["Faster reviews", "Gaps are listed."], ["Predictable cost", "Flat workspace price."], ["Quick start", "No project plan needed."]]),
  s("smbs", "SMB", "size", "Visibility and ramp speed", "A sales system a small team will actually keep up", "Start free, add a call, and let the notes, tasks and pipeline build from there.", "Everything after the call, handled",
    [["Notes and tasks", "From every conversation.", "notes"], ["Simple pipeline", "Deals without setup.", "pipeline"], ["Booking pages", "Look organised from day one.", "calendar"], ["Coaching", "Help new hires ramp.", "scorecard"]],
    [["Low overhead", "No admin role required."], ["Flat price", "Per workspace."], ["Grows with you", "Invite teammates."], ["Free start", "No card."]]),
];
