import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { I18nProvider } from "@/components/outlyr/i18n/provider";
import { TelemetryRuntime } from "@/components/outlyr/telemetry-runtime";

export const metadata: Metadata = {
  title: {
    default: "Outlyr | YouTube outlier intelligence",
    template: "%s | Outlyr",
  },
  description:
    "Find YouTube videos that outperform their channel baseline. Filter by format, subscribers, velocity, engagement and evidence quality.",
  applicationName: "Outlyr",
  icons: {
    icon: "/brand/outlyr-mark.svg",
  },
  openGraph: {
    title: "Outlyr",
    description: "YouTube outlier intelligence for creators who copy mechanisms, not videos.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080B16",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <I18nProvider>{children}<TelemetryRuntime /></I18nProvider>
      </body>
    </html>
  );
}
