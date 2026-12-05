import type { Metadata } from "next";
import { TelemetryDashboard } from "@/components/outlyr/telemetry-dashboard";

export const metadata: Metadata = {
  title: "Telemetry",
  description: "Privacy-first product telemetry dashboard for Outlyr.",
};

export default function TelemetryPage() {
  return <TelemetryDashboard />;
}
