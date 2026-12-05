import type { Metadata } from "next";
import { MethodologyContent } from "@/components/outlyr/methodology-content";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How Outlyr calculates YouTube outlier scores, confidence and evidence quality.",
};

export default function MethodologyPage() {
  return <MethodologyContent />;
}
