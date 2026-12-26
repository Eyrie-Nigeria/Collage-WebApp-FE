import type { Metadata } from "next";
import { TutorialMasterProfilePage } from "@/features/profiles/components/tutorial-master-profile-page";

export const metadata: Metadata = {
  title: "Educator profile",
  description: "View and manage your College tutorial master profile.",
};

export default function TutorialMasterProfileRoute() {
  return <TutorialMasterProfilePage />;
}
