import type { Metadata } from "next";
import { Cards, Cta, Faq, Heading, Hero, Section } from "@/components/sections";

export const metadata: Metadata = { title: "Security" };
export default function Security() {
  return (<>
    <Hero chip="Security" title="Plain facts about how your data is handled" text="What the product does today. We hold no third-party security certification yet and do not claim one."><span /></Hero>
    <Section><Cards items={[{ title: "Workspace isolation", text: "Every table has row-level security, so a workspace can read only its own rows." }, { title: "Authentication", text: "Email and password sign-in is handled by Supabase Auth; passwords are never stored in plain text." }, { title: "Secrets on the server", text: "AI and service keys are never sent to the browser." }, { title: "API keys", text: "Stored as hashes, shown once and revocable." }, { title: "Signed webhooks", text: "Each delivery carries an HMAC signature." }, { title: "Payments", text: "Card details are entered on Stripe, not on MeetLoop." }]} /></Section>
    <Section tone="mist"><Heading title="Questions teams ask" /><div className="mt-10"><Faq items={[["Which processors see content?", "Supabase stores it, Google Gemini processes it for AI features and the hosting provider runs the application."], ["Do I need consent to record?", "Often yes. Tell participants and follow the laws that apply to you."], ["Can data be deleted?", "Delete records in the app, or contact us to remove a workspace."]]} /></div></Section>
    <Cta />
  </>);
}
