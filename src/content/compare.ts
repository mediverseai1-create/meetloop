// Competitor descriptions are deliberately general and should be re-checked before launch.
export type Compare = { slug: string; name: string; title: string; text: string; them: string; theyWin: string; weWin: string; rows: [string, string, string][]; reasons: [string, string][] };

const check = (n: string) => `Varies; confirm with ${n}`;
const c = (slug: string, name: string, kind: string, them: string, theyWin: string, weWin: string): Compare => ({
  slug, name, them, theyWin, weWin,
  title: `A ${name} alternative your whole team can afford to try`,
  text: `${name} is a known ${kind}. MeetLoop puts notes, booking, coaching and forecasting in one workspace at a published flat price.`,
  rows: [["Capture", "Upload audio, captions or transcript text", check(name)], ["After the call", "Notes, tasks, CRM suggestions and email draft", check(name)], ["Scheduling and routing", "Booking pages built in; lead router on Pro", check(name)], ["Coaching", "Editable scorecards and reviews on Pro", check(name)], ["Forecasting", "Calculated from your deals on Pro", check(name)], ["Price", "Free, $47 or $57 per workspace a month", `See ${name}’s current pricing`]],
  reasons: [["A cost you can see up front", "Flat monthly prices are on the pricing page, with limits spelled out."], ["One place for the customer-facing team", "Sales and success read the same notes, deals and accounts."], ["Fewer subscriptions", "Notes, booking and call review live together."], ["Easy to leave", "CSV export and an API keep your data portable."]],
});

export const comparisons: Compare[] = [
  c("gong", "Gong", "revenue intelligence platform", "A broad platform for recording and analysing sales activity, with many integrations and mature management reporting.", "You need automatic meeting recording, dialer coverage, native CRM sync and enterprise controls.", "You want notes, scoring and a forecast for a small team, starting today at a published price."),
  c("otter", "Otter", "transcription and note-taking app", "A transcription tool used widely for meetings, lectures and interviews.", "You mainly want live transcripts of any kind of meeting.", "You want the transcript to update deals, tasks and a forecast."),
  c("fireflies", "Fireflies", "meeting assistant", "A meeting assistant that records, transcribes and searches conversations across a company.", "You want automatic recording for every department.", "You want sales pipeline, scoring and booking next to the notes. You can upload Fireflies transcripts."),
  c("fathom", "Fathom", "AI notetaker", "A notetaker that joins meetings, records and summarises them quickly.", "You mainly want hands-off recording and tidy notes.", "You want deal risk, approvals on record changes and questions across many calls."),
  c("chorus", "Chorus", "conversation intelligence product", "Conversation analytics aimed at sales organisations, offered as part of a larger data suite.", "You already buy that suite and want it in one contract.", "You want to try call scoring without a sales process."),
  c("clari", "Clari", "revenue platform", "Forecasting and revenue process software aimed at larger sales organisations.", "You run complex multi-level forecast roll-ups.", "You want a clear monthly forecast tied to real call evidence."),
  c("granola", "Granola", "AI notepad", "A personal meeting notepad that blends your own jottings with a transcript.", "You like writing your own notes and want them tidied.", "You want a shared team record without taking notes."),
];
