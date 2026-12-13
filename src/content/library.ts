// Playbooks, books, podcast guides, webinars, case studies and execution routines. All original.
export type Doc = { slug: string; title: string; tag: string; summary: string; body: string };
const d = (slug: string, tag: string, title: string, summary: string, body: string): Doc => ({ slug, tag, title, summary, body });

export const playbooks: Doc[] = [
  d("discovery-call", "Sales playbook", "Run a discovery call that earns a second one", "An agenda, five questions and a clean close.", `## Before
Read the last notes and write down the one thing you must learn.

## During
- Agree the agenda and the time
- Ask what prompted the conversation now
- Ask what it costs to leave things as they are
- Ask who else feels it
- Ask how a decision gets made

## Close
Name the next step, the owner and the date while everyone is still on the call.`),
  d("renewal-rescue", "Customer success playbook", "Rescue a renewal that has gone quiet", "What to check and what to send.", `## Check first
Look for unmet promises, the date of the last real conversation and whether your champion is still in post.

## Reach out
Lead with the open promise. Offer a date, not a vague catch-up.

## Widen
Ask to meet the person who now owns the outcome you were hired for.`),
  d("agency-follow-up", "Agency playbook", "Follow up after a scoping call", "Turn a chat into a written scope.", `## Within the hour
Send the goals in the client’s words and the open questions.

## Within two days
Send a one-page scope with what is excluded.

## In one week
Book a review call rather than waiting for a reply.`),
  d("message-testing", "Marketing playbook", "Test new messaging on live calls", "Use trackers to see if it is said and how buyers react.", `## Set up
Create a tracker for the new phrase and its likely variations.

## Watch
After two weeks, read the calls where it appeared.

## Decide
Keep the wording buyers repeat back to you.`),
];

export const books: Doc[] = [
  d("meeting-handbook", "Book", "The remote meeting handbook", "Agendas, roles and follow-through for distributed teams.", `## Purpose first
A meeting without a decision or a deliverable is a status update in disguise.

## Roles
Someone runs it, someone decides, everyone knows which is which.

## The written record
Capture decisions, owners and dates. Publish within a day.

## Recording and consent
Say that you are recording, why, and who will see it. Respect a no.`),
  d("prompt-handbook", "Book", "The Ask MeetLoop prompt handbook", "Questions worth asking your own call history.", `## For one deal
- What has the buyer said would stop this?
- Who have we not spoken to?
- What did we promise and not yet send?

## For the whole pipeline
- Which objections came up most this month?
- Which open deals have no dated next step?

## Good habits
Name the deal, ask one thing and open the sources before you repeat the answer.`),
  d("team-selling", "Book", "The collaborative selling handbook", "How sales, success and specialists share one account.", `## One record
Agree where account facts live and keep them there.

## Handoffs
Pass goals, risks and promises, not just contacts.

## Reviews
Discuss evidence from calls, and end with named actions.`),
];

export const podcast: Doc[] = [
  d("all-in-one-or-best-of-breed", "Sales", "All-in-one or best of breed?", "A guide for a 30-minute team discussion.", `This is a written discussion guide, not an audio episode.

## Questions
- Which tools do we open after a call?
- Where do we copy the same fact twice?
- What would we miss if we merged them?

## Try
List each subscription with its owner and last real use.`),
  d("coaching-without-surveillance", "Sales", "Coaching without surveillance", "Keep call review useful and fair.", `This is a written discussion guide, not an audio episode.

## Questions
- Do reps know what is reviewed and why?
- Can they pick the call?
- What happens with a low score?

## Try
Start with self-review before manager review.`),
  d("handoffs-that-hold", "Customer success", "Handoffs that hold", "What success needs from sales.", `This is a written discussion guide, not an audio episode.

## Questions
- Which promises most often get lost?
- Who owns the first 30 days?

## Try
Read the last three sales calls before kickoff.`),
];

export const webinars: Doc[] = [
  d("first-week", "Self-paced", "Your first week with MeetLoop", "A guided exercise from first upload to first forecast.", `This is a self-paced written session.

## Day 1
Add three open deals and upload one call for each.

## Day 2
Approve or reject the suggested updates.

## Day 3
Publish a booking page.

## Day 4
Write a five-point scorecard and score a call.

## Day 5
Open the forecast and fix the flagged deals.`),
  d("coaching-workshop", "Self-paced", "Scorecard workshop", "Build a rubric your team accepts.", `This is a self-paced written session.

## Exercise
Each person lists three behaviours from a recent win. Merge the list to five, define what a 2 and a 5 look like, then score the same call separately and compare.`),
];

export const caseStudies: Doc[] = [
  d("agency-friday-admin", "Illustrative", "An agency takes back Friday afternoon", "A four-person team moves admin to the end of each call.", `This is an illustrative scenario, not a real customer.

## Situation
Recaps were written from memory at the end of the week.

## Approach
Upload the recording after each call, approve suggestions, send the draft.

## What to measure
Minutes from call end to follow-up, and the share of deals with a dated next step.`),
  d("startup-ramp", "Illustrative", "A start-up shortens ramp for new sellers", "The founder’s calls become the training set.", `This is an illustrative scenario, not a real customer.

## Situation
Only the founder knew how to handle the hard questions.

## Approach
Save strong answers to a collection, write battlecards, score practice calls.

## What to measure
Weeks to first solo demo and scorecard averages.`),
  d("services-inbound", "Illustrative", "A services firm answers enquiries the same minute", "Qualification, routing and booking in one link.", `This is an illustrative scenario, not a real customer.

## Situation
Enquiries waited in a shared inbox.

## Approach
A three-question form routes each visitor to the right partner’s booking page.

## What to measure
Time from enquiry to booked meeting, and show-up rate.`),
];

/** [title, method, text, link] */
export const routines: [string, string, string, string][] = [
  ["Review deal risk every Monday", "weekly routine", "Open Analytics and clear the flags.", "/revenue-intelligence/pipeline-management"],
  ["Score a new hire’s first calls", "built-in feature", "Apply one scorecard to each.", "/conversation-intelligence/sales-call-scoring"],
  ["Draft a business case", "built-in feature", "Generate it from the deal page.", "/revenue-intelligence"],
  ["Ask what is blocking a deal", "prompt", "Use Ask MeetLoop with the deal selected.", "/agentic-platform/ask-meetloop"],
  ["List open promises before renewal", "agent", "Save it once, run per account.", "/agentic-platform/agent-builder"],
  ["Analyse win and loss reasons", "built-in feature", "Read objections across closed deals.", "/revenue-intelligence/win-loss-analysis"],
  ["Collect buyer language for campaigns", "prompt", "Ask for exact phrases about one pain.", "/solutions/marketing-managers"],
  ["Audit record hygiene", "weekly routine", "Clear pending CRM suggestions.", "/ai-meeting-assistant/crm-data-entry"],
  ["Build an onboarding playlist", "built-in feature", "Save strong moments to a collection.", "/use-case/sales-coaching"],
  ["Prepare a forecast call", "weekly routine", "Check commit deals for next steps.", "/revenue-intelligence/sales-forecasting"],
  ["Draft a proposal outline", "agent", "Turn discovery notes into sections.", "/agentic-platform/agent-builder"],
  ["Summarise competitor mentions", "prompt", "Ask which names came up and why.", "/use-case/win-loss-analysis"],
];
