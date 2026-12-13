# MeetLoop: reference audit and implementation checklist

Reference: avoma.com (audited 2026-12-12 at 1366px and 375px). Sitemap: 780 URLs, mostly blog (342), playbooks (89) and use cases (45).

## Design system
| Token | Value |
|---|---|
| Ink / dark sections | #0E1017 |
| Primary button | #E34626, pill (52px radius), white circle with chevron |
| Secondary button | white, 1px grey border, pill |
| Product colours | Assistant #CB8903/#F2B90C, Scheduler #14A7EE, Conversation #A63DF5, Revenue #10B981, Agents #E94B35 |
| Fonts | Inter (headings, buttons), DM Sans (body) |
| H1 / H2 / H3 | 68 / 56 / 40px, weight 600 |
| Header | white, 76px, sticky; 4 dropdowns + 2 links; Login, demo, sign-up; dark announcement bar above |
| Mobile | logo, Login, round menu button; stacked centred hero |

## Homepage order
1 announcement · 2 centred hero with 4 coloured words · 3 four product tabs with screen · 4 logo wall · 5 dark quote band + 3 pains ·
6 efficiency/effectiveness 2+2 cards converging to one platform · 7 four product blocks (icon, H2, copy, button, 5-6 item tab list + coloured screen panel) ·
8 three price cards · 9 three-column comparison table · 10 orange statement panel · 11 integrations by category · 12 security ·
13 dark question list ending "Yes, you can" · 14 customer stories · 15 support (2 cards) · 16 closing CTA · 17 footer (stores, socials, 5 columns, legal)

## Page templates
Product hub, feature page (hero, screen, problem, capabilities, stats, 3 steps, related, FAQ, further reading), solution page,
pricing (dark hero, plan cards + add-on column, full comparison), comparison page with lead form, integrations directory, demo (form split),
resource indexes and articles, company, careers, legal.

## Deliberate differences (honesty and IP)
- Original copy, logo, illustrations. No reference assets.
- No invented customers, quotes, ratings, review badges, team counts or certifications. Those slots hold labelled sample content.
- No mobile apps or store badges: MeetLoop has none.
- No meeting bot or native CRM sync (needs vendor apps). Upload, transcript import, CSV, webhooks, API and MCP cover it.
- Pricing is monthly per workspace to match the two supplied Stripe links: Free $0, Starter $47, Pro $57. No annual toggle.
- Blog/playbook/use-case libraries have representative original articles, not the reference's hundreds of posts.

## Checklist
- [x] Design system, header, footer, mobile menu
- [x] Homepage (all sections)
- [x] Hubs, feature, solution, use-case, comparison, integration pages
- [x] Pricing, company, resource, legal pages
- [x] Schema: booking, routing, scorecards, trackers, quotas, agents
- [x] App: scheduler, lead router, scoring, forecasting, win-loss, churn, agents
- [x] Unit and schema tests, production build, link crawl
- [x] Visual spot-check of home (desktop, mobile), pricing, feature, comparison, sign-up
- [ ] Section-by-section visual comparison of every other page
- [ ] Signed-in flows against a real Supabase project, Gemini and Stripe
- [x] Commit, push branch, deployment notes
- [ ] Deploy on Hostinger
