import { hubs, type Color } from "./product";
import { solutions } from "./solutions";
import { useCases } from "./usecases";
import { categories } from "./integrations";

export type NavLink = { label: string; href: string; note?: string };
export type NavColumn = { title: string; color?: Color; links: NavLink[] };
const pairs = (l: string[][]): NavLink[] => l.map(([label, href, note]) => ({ label, href, note }));
const sol = (group: string) => solutions.filter((s) => s.group === group).map((s) => ({ label: s.name, href: `/solutions/${s.slug}`, note: s.note }));

export const menus: { name: string; badge?: string; columns: NavColumn[] }[] = [
  { name: "Product", columns: hubs.map((h) => ({ title: h.short, color: h.color, links: [
    ...h.features.map((f) => ({ label: f.name, href: `/${h.slug}/${f.slug}`, note: f.note })),
    ...(h.slug === "agentic-platform" ? [{ label: "API Platform", href: "/developers", note: "REST API and webhook reference" }] : []),
  ] })) },
  { name: "Solutions", badge: "NEW", columns: [
    { title: "By role", links: sol("role") },
    { title: "By team size", links: sol("size") },
    { title: "By use case", links: [...useCases.map((u) => ({ label: u.name, href: `/use-case/${u.slug}`, note: u.note })), { label: "Revenue execution", href: "/revenue-execution", note: "Routines you can run today" }] },
  ] },
  { name: "Integrations", columns: categories.map((c) => ({ title: c.name, links: c.items.map((i) => ({ label: i.name, href: `/integrations/${i.slug}` })) })) },
  { name: "Learn", columns: [
    { title: "Read", links: pairs([["Blog", "/blog", "Selling and meeting craft"], ["Playbooks", "/playbooks", "Step-by-step routines"], ["Books", "/books", "Longer guides"], ["Glossary", "/glossary", "Terms explained"]]) },
    { title: "Watch and practise", links: pairs([["Case studies", "/case-studies", "Illustrative walkthroughs"], ["Webinars", "/webinars", "Self-paced sessions"], ["Podcast", "/podcast", "Team discussion guides"]]) },
    { title: "Support", links: pairs([["Help documentation", "/help", "How to use MeetLoop"], ["Software comparisons", "/compare", "Choosing a tool"], ["Contact us", "/contact", "Talk to a person"]]) },
  ] },
];

export const footerColumns: NavColumn[] = [
  { title: "Solutions", links: solutions.filter((s) => s.group === "role").map((s) => ({ label: `For ${s.name}`, href: `/solutions/${s.slug}` })) },
  { title: "Resources", links: pairs([["Blog", "/blog"], ["Playbooks", "/playbooks"], ["Podcast", "/podcast"], ["Software Comparisons", "/compare"], ["Help Documentation", "/help"], ["Pricing", "/pricing"]]) },
  { title: "Company", links: pairs([["About Us", "/company"], ["Careers", "/careers"], ["Contact Us", "/contact"]]) },
  { title: "Comparisons", links: ["gong", "otter", "fireflies", "fathom", "chorus", "clari", "granola"].map((s) => ({ label: `MeetLoop vs. ${s[0].toUpperCase()}${s.slice(1)}`, href: `/compare/${s}` })) },
  { title: "Popular features", links: pairs([["AI Meeting Note Taker", "/ai-meeting-assistant/meeting-notes"], ["CRM Data Entry", "/ai-meeting-assistant/crm-data-entry"], ["Sales Call Scoring", "/conversation-intelligence/sales-call-scoring"], ["AI Sales Coaching", "/conversation-intelligence/ai-sales-coaching"], ["Sales Forecasting", "/revenue-intelligence/sales-forecasting"], ["Pipeline Management", "/revenue-intelligence/pipeline-management"], ["Win-loss Analysis", "/revenue-intelligence/win-loss-analysis"], ["Ask MeetLoop", "/agentic-platform/ask-meetloop"], ["Agents", "/agentic-platform/agent-builder"]]) },
];
