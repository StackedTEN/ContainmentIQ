import type { Metadata } from "next";

// Self-hosted brand fonts (no runtime Google Fonts link, no build-time network).
// Sora = display, IBM Plex Sans = body, IBM Plex Mono = code/metrics.
import "@fontsource/sora/500.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";

import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "Containment Command Lab — Human-approved agentic AI containment",
  description:
    "A safe, public lab exploring human-approved agentic AI containment during cyber incidents. Machine-speed containment reasoning. Human-approved action. Simulated actions only — no production systems are modified.",
  applicationName: "Containment Command Lab",
  authors: [{ name: "RedCon1 Response" }],
  keywords: [
    "incident response",
    "agentic AI",
    "cyber resilience",
    "containment",
    "SOC",
    "human-in-the-loop",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
