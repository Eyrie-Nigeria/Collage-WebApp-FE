import type { Metadata } from "next";
import { TutorSettingsPage } from "@/features/tutor-dashboard/components/tutor-settings-page";

export const metadata: Metadata = {
  title: "Account settings",
};

export default function TutorSettingsRoute() {
  return <TutorSettingsPage />;
}
