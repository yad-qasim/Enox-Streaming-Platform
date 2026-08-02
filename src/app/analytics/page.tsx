import { AnalyticsPage } from "@/components/analytics-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics — Enox",
  description: "Real-time analytics and status for Enox.",
};

export const revalidate = 60;

export default function AnalyticsRoute() {
  return <AnalyticsPage />;
}
