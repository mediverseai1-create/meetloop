import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "MeetLoop: AI meeting notes, scheduling, coaching and forecasting", template: "%s | MeetLoop" },
  description: "MeetLoop writes your meeting notes, books your calls, scores your conversations and keeps your forecast honest, in one connected workspace.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
