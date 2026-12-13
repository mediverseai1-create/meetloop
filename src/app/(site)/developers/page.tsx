import type { Metadata } from "next";
import { Cta, Hero, Section } from "@/components/sections";
import { Body } from "@/components/Page";

export const metadata: Metadata = { title: "API platform" };
const doc = `## Authentication
Create a key under Integrations (Pro plan) and send it as: Authorization: Bearer YOUR_KEY

## Read records
- GET /api/v1/deals
- GET /api/v1/calls
- GET /api/v1/contacts
- GET /api/v1/tasks

## MCP
Point a compatible client at /api/mcp with the same Bearer key.

## Webhooks
Add an https URL under Integrations. A call.processed event is posted with an X-MeetLoop-Signature header, the HMAC SHA-256 of the raw body using your webhook secret.`;
export default function Developers() {
  return (<><Hero chip="Developers" title="Build on your own meeting data" text="A small REST API, an MCP endpoint and signed webhooks."><span /></Hero><Section><Body source={doc} /></Section><Cta /></>);
}
