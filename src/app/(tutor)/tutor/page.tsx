import type { Metadata } from "next";
import { TutorDashboardOverview } from "@/features/tutor-dashboard/components/tutor-dashboard-overview";

export const metadata: Metadata = {
  title: "Teaching workspace",
  description: "Manage your College teaching workspace.",
};

export default function TutorHomePage() {
  return <TutorDashboardOverview />;
}
