export type Integration = { slug: string; name: string; how: string; steps: [string, string, string] };
export type Category = { slug: string; name: string; blurb: string; items: Integration[] };

const via = {
  audio: (n: string): Integration["steps"] => [`Record the meeting in ${n} as you normally do.`, `Download the audio or transcript file from ${n}.`, "Upload it in MeetLoop and choose the deal."],
  data: (n: string): Integration["steps"] => [`Export deals or contacts from ${n} as CSV and import them.`, "Approve suggested field updates after each call.", `Send approved values back to ${n} with a webhook, the API or a CSV export.`],
  cal: (n: string): Integration["steps"] => ["Create a booking page and share its link.", `Invitees download the calendar file and add it to ${n}.`, "Manage upcoming meetings from the Scheduler."],
};
const i = (slug: string, name: string, how: string, kind: keyof typeof via): Integration => ({ slug, name, how, steps: via[kind](name) });

export const categories: Category[] = [
  { slug: "calendar", name: "Calendar", blurb: "Add booked meetings to the calendar you use.", items: [i("google-calendar", "Google Calendar", "Calendar file", "cal"), i("outlook-calendar", "Outlook Calendar", "Calendar file", "cal")] },
  { slug: "video-conferencing", name: "Conferencing", blurb: "Bring recordings and transcripts in.", items: [i("zoom", "Zoom", "Upload recordings and captions", "audio"), i("google-meet", "Google Meet", "Upload recordings and transcripts", "audio"), i("microsoft-teams", "Microsoft Teams", "Upload recordings and VTT", "audio"), i("webex", "Webex", "Upload recordings", "audio")] },
  { slug: "dialer", name: "Dialer", blurb: "Analyse phone calls from your dialer’s exports.", items: [i("aircall", "Aircall", "Upload call audio", "audio"), i("dialpad", "Dialpad", "Upload call audio", "audio"), i("ringcentral", "RingCentral", "Upload call audio", "audio")] },
  { slug: "crm", name: "CRM", blurb: "Move records with CSV, API and webhooks.", items: [i("salesforce", "Salesforce", "CSV and webhooks", "data"), i("hubspot", "HubSpot", "CSV and webhooks", "data"), i("pipedrive", "Pipedrive", "CSV and webhooks", "data"), i("zoho", "Zoho CRM", "CSV and webhooks", "data")] },
  { slug: "collaboration", name: "Collaboration", blurb: "Post call outcomes where your team talks.", items: [
    { slug: "slack", name: "Slack", how: "Incoming webhook", steps: ["Create an incoming webhook in Slack.", "Paste it under Integrations in MeetLoop.", "Processed calls post their outcome to the channel."] },
    { slug: "zapier", name: "Zapier", how: "Signed webhooks", steps: ["Create a catch-hook trigger in Zapier.", "Add its URL as a webhook in MeetLoop.", "Map the call.processed event to any action."] }] },
];
export const allIntegrations = categories.flatMap((c) => c.items.map((x) => ({ ...x, category: c })));
